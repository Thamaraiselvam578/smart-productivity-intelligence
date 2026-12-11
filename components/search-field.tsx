import { Search } from '@mui/icons-material'
import { InputAdornment, TextField } from '@mui/material'
import { revalidatePath } from 'next/cache'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { use } from 'react'

type Props = {
    sx?: any
}

const SearchField = (props: Props) => {
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()

    const onSeach = (searchText: string) => {
        router.push(`${pathname}?search=${searchText}`)
        revalidatePath(pathname)
    }

    return (
        <TextField
            sx={{ "& input::placeholder": { fontSize: 14 }, ...props.sx }}
            onChange={(e) => onSeach(e.target.value)}
            InputProps={{
                startAdornment: (
                    <InputAdornment position='start'>
                        <Search sx={{ fontSize: 18 }} />
                    </InputAdornment>
                )
            }}
            size="small"
            placeholder="Search"
        />
    )
}

export default SearchField