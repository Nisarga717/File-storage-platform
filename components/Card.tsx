import React from 'react'
import { Models } from 'node-appwrite'
import Link from 'next/link'
import Thumbnail from './Thumbnail'
import { convertFileSize } from '@/lib/utils'
import FormattedDateTime from './FormattedDateTime'
import ActionsDropDown from './ActionDropDown'

const Card = ({file}:{file:Models.Document}) => {
  const fileData = file as any;
  return (
    <div className="file-card">
      <div className="flex justify-between">
        <Link href={fileData.url} target="_blank">
          <Thumbnail
            type = {fileData.type}
            extension = {fileData.extension}
            url = {fileData.url}
            className="!size-20"
            imageClassName='!size-11'
          />
        </Link>

        <div className="flex flex-col items-end justify-between">
            <ActionsDropDown file={file}/>

            <p className="body-1">
                {convertFileSize(fileData.size)}
            </p>
        </div>
        
      </div>

      <Link href={fileData.url} target="_blank" className="file-card-details">
        <p className="subtitle-2 line-clamp-1">{fileData.name}</p>
        <FormattedDateTime date={file.$createdAt} className="body-2 text-light-100" />
        <p className="caption line-clamp-1 text-light-200">By: {fileData.owner?.fullName}</p>
      </Link>
    </div>
  )
}


export default Card