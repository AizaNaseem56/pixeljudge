const sizes = {
  sm: 'h-5 w-5',
  md: 'h-10 w-10',
}

function ColorSwatch({ color, size = 'md' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-lg border border-brown/30 ${sizes[size]}`}
      style={{ backgroundColor: color }}
    />
  )
}

export default ColorSwatch