import React from 'react'

export default function AlbumCard({ album, onSelect }) {
  return (
    <div
      onClick={() => onSelect?.(album)}
      className="min-w-[160px] max-w-[180px] p-3 rounded-lg bg-[#181818] hover:bg-[#282828] cursor-pointer transition duration-200 group flex flex-col"
    >
      <div className="relative mb-3">
        <img
          src={album.image}
          className="w-full h-36 object-cover rounded-md shadow-md"
          alt={album.name}
        />
      </div>
      <p className="font-bold text-sm truncate">{album.name}</p>
      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{album.desc}</p>
    </div>
  )
}
