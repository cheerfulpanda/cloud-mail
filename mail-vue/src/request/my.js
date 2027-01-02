import http from '@/axios/index.js';

export function loginUserInfo() {
    return http.get('/my/loginUserInfo')
}

export function resetPassword(password) {
    return http.put('/my/resetPassword', {password})
}

export function setPassword(password) {
    return http.put('/my/setPassword', {password})
}

export function userDelete() {
    return http.delete('/my/delete')
}

