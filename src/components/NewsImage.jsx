import { useState } from 'react'
import Icon from './Icon'

// News article image with a graceful fallback panel when the source 404s/hotlink-blocks.
export default function NewsImage({ src, alt, fallbackClass }) {
  const [failed, setFailed] = useState(!src)

  if (failed) {
    return (
      <div className={fallbackClass}>
        <Icon name="image" size={28} stroke={1.5} />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
