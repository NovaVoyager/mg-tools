import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { readSvgTextPixels } from './svgTextPixels';

const formats = [
  { value: 'image/png', label: 'PNG', ext: 'png', desc: '无损压缩，支持透明' },
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg', desc: '有损压缩，体积小' },
  { value: 'image/webp', label: 'WebP', ext: 'webp', desc: '新一代格式，兼顾质量和体积' },
];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} Bytes`;
  const units = ['KB', 'MB', 'GB'];
  const power = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length);
  return `${Number((bytes / 1024 ** power).toFixed(2))} ${units[power - 1]}`;
}

function sizeChange(original, converted) {
  if (converted === original) return '与原图大小相同';
  const percent = Math.abs((converted - original) / original * 100);
  return `比原图${converted < original ? '小' : '大'} ${Number(percent.toFixed(1))}%`;
}

export default function ImageConverter() {
  const { colors } = useTheme();
  const [source, setSource] = useState(null);
  const [outputFormat, setOutputFormat] = useState('image/png');
  const [quality, setQuality] = useState(0.9);
  const selectedFormat = formats.find(format => format.value === outputFormat);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const fileInputRef = useRef(null);
  const readerRef = useRef(null);
  const workerRef = useRef(null);
  const pendingRef = useRef(false);

  useEffect(() => () => {
    readerRef.current?.abort();
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  function clearResult(releaseWorker = false) {
    if (pendingRef.current || releaseWorker) {
      workerRef.current?.terminate();
      workerRef.current = null;
    }
    pendingRef.current = false;
    setIsConverting(false);
    setError('');
    setResult(null);
  }

  function handleFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('请选择有效的图片文件');
      return;
    }

    readerRef.current?.abort();
    clearResult(true);
    setSource(null);
    const reader = new FileReader();
    readerRef.current = reader;
    reader.onload = () => {
      readerRef.current = null;
      setSource({ file, preview: reader.result });
    };
    reader.onerror = () => {
      readerRef.current = null;
      setError('无法读取图片，请重新选择文件。');
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }

  function handleDragOver(e) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    setIsDragging(false);
  }

  async function convertImage() {
    if (!source || pendingRef.current) return;
    pendingRef.current = true;
    setError('');
    setResult(null);
    setIsConverting(true);

    function failConversion(message = '图片处理引擎运行失败，请重试。') {
      workerRef.current?.terminate();
      workerRef.current = null;
      pendingRef.current = false;
      setError(message);
      setIsConverting(false);
    }

    let worker = workerRef.current;
    try {
      if (!worker) {
        worker = new Worker(new URL('./imageProcessor.worker.js', import.meta.url), { type: 'module' });
        workerRef.current = worker;
        worker.addEventListener('message', ({ data }) => {
          if (workerRef.current !== worker) return;
          pendingRef.current = false;
          setIsConverting(false);
          if (data.error) {
            worker.terminate();
            workerRef.current = null;
            setError(data.error);
          } else {
            setResult(data);
          }
        });
        worker.addEventListener('error', () => {
          if (workerRef.current === worker) failConversion();
        });
      }
      let rgba;
      try {
        rgba = await readSvgTextPixels(source.file, source.preview);
      } catch {
        if (workerRef.current === worker) {
          failConversion('无法读取 SVG 中的文字，请将文字转换为路径后重试。');
        }
        return;
      }
      if (workerRef.current !== worker) return;
      worker.postMessage(
        { file: source.file, outputFormat, quality, rgba },
        rgba ? [rgba.pixels.buffer] : []
      );
    } catch {
      if (workerRef.current === worker) failConversion();
    }
  }

  function downloadImage() {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result.dataUrl;
    link.download = `mg-${Date.now()}.${selectedFormat.ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function reset() {
    readerRef.current?.abort();
    clearResult(true);
    setSource(null);
    fileInputRef.current.value = '';
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <header style={{ marginBottom: '40px' }}>
        <h2 style={{
          color: colors.textPrimary,
          fontSize: '1.8rem',
          fontWeight: '600',
          margin: '0 0 8px 0',
          transition: 'color 0.3s ease',
        }}>
          图片格式转换
        </h2>
        <p style={{
          color: colors.textTertiary,
          fontSize: '1rem',
          margin: 0,
          transition: 'color 0.3s ease',
        }}>
          在本地压缩图片，或转换为 PNG、JPEG、WebP。动图导出为首帧。
        </p>
      </header>

      {/* 上传区域 */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? colors.primary : colors.borderLight}`,
          borderRadius: '16px',
          padding: '50px 30px',
          textAlign: 'center',
          cursor: 'pointer',
          background: isDragging ? colors.primaryBg : colors.cardBg,
          transition: 'all 0.3s ease',
          marginBottom: '30px',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            handleFile(e.target.files[0]);
            e.target.value = '';
          }}
          style={{ display: 'none' }}
        />
        <div style={{
          width: '64px',
          height: '64px',
          margin: '0 auto 20px',
          background: colors.primaryBg,
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8rem',
          transition: 'background 0.3s ease',
        }}>
          📁
        </div>
        <p style={{
          color: colors.textPrimary,
          fontSize: '1.1rem',
          margin: '0 0 8px 0',
          transition: 'color 0.3s ease',
        }}>
          拖放图片到这里，或点击选择文件
        </p>
        <p style={{
          color: colors.textQuaternary,
          fontSize: '0.9rem',
          margin: 0,
          transition: 'color 0.3s ease',
        }}>
          支持 PNG, JPEG, WebP, GIF, BMP, AVIF 等格式
        </p>
      </div>

      {error && (
        <p role="alert" style={{ color: colors.errorText, margin: '0 0 20px' }}>{error}</p>
      )}

      {/* 转换设置和预览 */}
      {source && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px',
          marginBottom: '30px',
        }}>
          {/* 原图 */}
          <div style={{
            background: colors.cardBg,
            borderRadius: '16px',
            padding: '20px',
            border: `1px solid ${colors.border}`,
            transition: 'all 0.3s ease',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}>
              <h3 style={{
                color: colors.textPrimary,
                margin: 0,
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'color 0.3s ease',
              }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  background: colors.warning,
                  borderRadius: '50%',
                }}></span>
                原始图片
              </h3>
              <span style={{
                color: colors.textTertiary,
                fontSize: '0.85rem',
                transition: 'color 0.3s ease',
              }}>
                {formatBytes(source.file.size)}
              </span>
            </div>
            <div style={{
              background: colors.inputBg,
              border: `1px solid ${colors.border}`,
              borderRadius: '12px',
              padding: '16px',
              minHeight: '200px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
            }}>
              <img
                src={source.preview}
                alt="Original"
                style={{
                  maxWidth: '100%',
                  maxHeight: '250px',
                  borderRadius: '8px',
                  objectFit: 'contain',
                }}
              />
            </div>
            <div style={{
              marginTop: '12px',
              padding: '12px',
              background: colors.inputBg,
              border: `1px solid ${colors.border}`,
              borderRadius: '8px',
              transition: 'all 0.3s ease',
            }}>
              <p style={{
                color: colors.textSecondary,
                fontSize: '0.8rem',
                margin: 0,
                wordBreak: 'break-all',
                transition: 'color 0.3s ease',
              }}>
                {source.file.name} • {source.file.type}
              </p>
            </div>
          </div>

          {/* 转换后 */}
          <div style={{
            background: colors.cardBg,
            borderRadius: '16px',
            padding: '20px',
            border: `1px solid ${colors.border}`,
            transition: 'all 0.3s ease',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}>
              <h3 style={{
                color: colors.textPrimary,
                margin: 0,
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'color 0.3s ease',
              }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  background: result ? colors.success : colors.textDisabled,
                  borderRadius: '50%',
                }}></span>
                转换结果
              </h3>
              {result && (
                <span style={{
                  color: colors.success,
                  fontSize: '0.85rem',
                  fontWeight: '500',
                }}>
                  {formatBytes(result.size)}
                </span>
              )}
            </div>
            <div style={{
              background: colors.inputBg,
              border: `1px solid ${colors.border}`,
              borderRadius: '12px',
              padding: '16px',
              minHeight: '200px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
            }}>
              {result ? (
                <img
                  src={result.dataUrl}
                  alt="Converted"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '250px',
                    borderRadius: '8px',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <div style={{
                  textAlign: 'center',
                  color: colors.textDisabled,
                  transition: 'color 0.3s ease',
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🎯</div>
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>
                    选择格式后点击转换
                  </p>
                </div>
              )}
            </div>
            {result && (
              <div style={{
                marginTop: '12px',
                padding: '12px',
                background: colors.successBg,
                borderRadius: '8px',
                border: `1px solid ${colors.successBorder}`,
                transition: 'all 0.3s ease',
              }}>
                <p style={{
                  color: colors.success,
                  fontSize: '0.8rem',
                  margin: 0,
                }}>
                  ✓ 转换完成 • {selectedFormat.label} • {sizeChange(source.file.size, result.size)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 转换选项 */}
      {source && (
        <div style={{
          background: colors.cardBg,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${colors.border}`,
          transition: 'all 0.3s ease',
        }}>
          <h3 style={{
            color: colors.textPrimary,
            margin: '0 0 20px 0',
            fontSize: '1rem',
            fontWeight: '600',
            transition: 'color 0.3s ease',
          }}>
            转换设置
          </h3>

          {/* 格式选择 */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              color: colors.textSecondary,
              display: 'block',
              marginBottom: '12px',
              fontSize: '0.9rem',
              transition: 'color 0.3s ease',
            }}>
              输出格式
            </label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {formats.map((format) => (
                <button
                  key={format.value}
                  onClick={() => {
                    if (format.value === outputFormat) return;
                    clearResult();
                    setOutputFormat(format.value);
                  }}
                  style={{
                    padding: '14px 20px',
                    borderRadius: '12px',
                    border: outputFormat === format.value
                      ? `2px solid ${colors.primary}`
                      : `2px solid ${colors.borderLight}`,
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    fontWeight: '500',
                    background: outputFormat === format.value
                      ? colors.primaryBg
                      : colors.cardBg,
                    color: outputFormat === format.value ? colors.primaryLight : colors.textSecondary,
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    minWidth: '140px',
                  }}
                >
                  <div style={{ fontWeight: '600', marginBottom: '4px' }}>{format.label}</div>
                  <div style={{
                    fontSize: '0.75rem',
                    color: colors.textQuaternary,
                    fontWeight: '400',
                    transition: 'color 0.3s ease',
                  }}>
                    {format.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 质量调节 */}
          {outputFormat !== 'image/png' && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}>
                <label style={{
                  color: colors.textSecondary,
                  fontSize: '0.9rem',
                  transition: 'color 0.3s ease',
                }}>
                  压缩质量
                </label>
                <span style={{
                  color: colors.primary,
                  fontSize: '0.95rem',
                  fontWeight: '600',
                }}>
                  {Math.round(quality * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={quality}
                onChange={(e) => {
                  clearResult();
                  setQuality(parseFloat(e.target.value));
                }}
                style={{
                  width: '100%',
                  height: '6px',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  appearance: 'none',
                  background: `linear-gradient(to right, ${colors.primary} ${quality * 100}%, ${colors.borderLight} ${quality * 100}%)`,
                }}
              />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '8px',
                fontSize: '0.75rem',
                color: colors.textQuaternary,
                transition: 'color 0.3s ease',
              }}>
                <span>体积更小</span>
                <span>质量更高</span>
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            paddingTop: '8px',
          }}>
            <button
              onClick={convertImage}
              disabled={isConverting}
              style={{
                padding: '14px 32px',
                borderRadius: '10px',
                border: 'none',
                cursor: isConverting ? 'not-allowed' : 'pointer',
                fontSize: '0.95rem',
                fontWeight: '600',
                background: colors.gradientPrimary,
                color: '#fff',
                transition: 'all 0.2s ease',
                opacity: isConverting ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {isConverting ? (
                <>
                  <span style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }}></span>
                  转换中...
                </>
              ) : (
                <>🔄 开始转换</>
              )}
            </button>

            {result && (
              <button
                onClick={downloadImage}
                style={{
                  padding: '14px 32px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  background: colors.gradientSuccess,
                  color: '#fff',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                ⬇️ 下载图片
              </button>
            )}

            <button
              onClick={reset}
              style={{
                padding: '14px 24px',
                borderRadius: '10px',
                border: `1px solid ${colors.borderLight}`,
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '500',
                background: 'transparent',
                color: colors.textSecondary,
                transition: 'all 0.2s ease',
              }}
            >
              重置
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          background: #fff;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        input[type="range"]::-moz-range-thumb {
          width: 18px;
          height: 18px;
          background: #fff;
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}
