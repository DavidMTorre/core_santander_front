/**
 * Logo de marca de Santander.
 * Isotipo: círculo rojo corporativo (#EC0000) con el símbolo de la llama
 * en blanco.
 *
 * @param {Object} props
 * @param {number} [props.size=44]      Tamaño del isotipo en px.
 * @param {boolean} [props.wordmark=true] Mostrar el texto "Santander".
 * @param {'dark'|'light'} [props.variant='dark'] Color del texto.
 */

export default function Logo({ size = 44, wordmark = true, variant = 'dark' }) {
  const textColor = variant === 'light' ? '#ffffff' : '#EC0000'
  const subColor = variant === 'light' ? 'rgba(255,255,255,.8)' : '#6b6b7b'
  // El texto escala con el tamaño del isotipo.
  const nameSize = Math.round(size * 0.5)
  const subSize = Math.max(9, Math.round(size * 0.23))

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Santander"
        role="img"
      >
        {/* Disco rojo corporativo */}
        <circle cx="24" cy="24" r="24" fill="#EC0000" />
        {/* Símbolo de la llama en blanco */}
        <path
          d="M24 11
             c5.4 3 8.4 6.6 8.4 11.4
             0 4.2-2.7 7.3-6.6 8.7
             1.3-1.7 1.9-3.4 1.9-5.2
             0-3.4-2.1-5.9-5.4-8.1
             1.1 2.4 1.2 4.2.3 6
             -0.7 1.4-2 2.4-2 4.2
             0 1.6 1 3 2.6 3.7
             -4.8-0.7-8-3.9-8-8.4
             0-5.1 3.5-9 8.8-12.3 Z"
          fill="#ffffff"
        />
      </svg>

      {wordmark && (
        <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.04 }}>
          <span
            style={{
              fontWeight: 800,
              fontSize: nameSize,
              color: textColor,
              letterSpacing: '-0.5px',
            }}
          >
            Santander
          </span>
          <span
            style={{
              fontSize: subSize,
              fontWeight: 700,
              color: subColor,
              letterSpacing: '1.2px',
            }}
          >
            CORE FINANCIERO
          </span>
        </span>
      )}
    </span>
  )
}
