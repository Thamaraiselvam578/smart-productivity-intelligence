"use client"

import { createContext } from 'react'

type User = {
    id: number,
    employee_id: string,
    first_name: string,
    last_name: string,
    avatar: string,
    role: string,
    office_mail: string,
    personal_mail: string,
    phone_no: string,
    dob: Date | string,
    address: string,
    created_at: Date | string,
    updated_at: Date | string,
    domain: Domain | null,
    designation?: Designation | null
}

type Domain = {
    id: number,
    domain_name: string,
}

type Designation = {
    id: number,
    designation_name: string,
}

export const sessionType: User = {
    id: 0,
    employee_id: "",
    first_name: "",
    last_name: "",
    avatar: "",
    role: "",
    office_mail: "",
    personal_mail: "",
    phone_no: "",
    dob: "",
    address: "",
    created_at: "",
    updated_at: "",
    domain: null,
    designation: null
}

export const Session = createContext({ session: sessionType, updateSession: () => { } })
