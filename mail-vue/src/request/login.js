import http from '@/axios/index.js';

export function login(email, password, token) {
    return http.post('/login', {email, password, token})
}

export function logout() {
    return http.delete('/logout', {noMsg: true})
}

export function register(form) {
    return http.post('/register', form)
}

export function sendRegisterEmailCode(email) {
    return http.post('/register/sendCode', { email })
}
