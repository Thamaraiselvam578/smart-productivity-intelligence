export const OFFICE_START_TIME = "09:45:00"
export const OFFICE_END_TIME = "06:45:00"

export const NEXT_APP_URL = process.env.NODE_ENV === "development" ?
    process.env.NEXT_APP_LOCAL_SERVER_URL :
    process.env.NEXT_APP_LIVE_SERVER_URL

export const APP_MEDIA_URL = (process.env.NODE_ENV === "development" ?
    process.env.NEXT_PUBLIC_APP_LOCAL_SERVER_URL :
    process.env.NEXT_PUBLIC_APP_LIVE_SERVER_URL) + "/api/media/"