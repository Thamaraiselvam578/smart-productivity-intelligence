import axios from "axios";
import toast from "react-hot-toast";
import nodemailer from 'nodemailer';
import path from 'path';

export const parseHeaders = (request: Request): Record<string, string> => {
    const headers: Record<string, string> = {};
    request.headers.forEach((value, name) => {
        headers[name] = value;
    });
    return headers;
};

export const parseQuery = (request: Request): Record<string, string> => {
    const url = new URL(request.url);
    return parseSearchParams(url);
};

export const parseSearchParams = (url: URL): Record<string, string> => {
    const searchParams = new URLSearchParams(url.search);
    const data: Record<string, string> = {};
    for (const [name, value] of searchParams) {
        data[name] = value;
    }
    return data;
};


export const parseRequest = (request: Request): { query: Record<string, string>; headers: Record<string, string> } => {
    const queryParams = parseQuery(request);
    const headerParams = parseHeaders(request);
    return { query: queryParams, headers: headerParams };
};

export const axiosInstance = axios.create({
    // baseURL: process.env.BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    },
});

axiosInstance.interceptors.request.use(
    config => config,
    error => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    resp => resp,
    async (error) => {
        toast.error(error?.response?.data?.message)
        return Promise.reject(error);
    }
);