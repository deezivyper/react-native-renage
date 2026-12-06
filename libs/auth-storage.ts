import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'authToken'
const REFRESH_TOKEN_KEY = "refreshToken"


export async function saveToken(accessToken:string, refreshToken:string): Promise<void>{
    await Promise.all([
        SecureStore.setItemAsync(ACCESS_TOKEN_KEY,accessToken),
        SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken)
    ])
}

export async function getAccessToken():Promise<string|null>{
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken():Promise<string|null>{
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function clearToken():Promise<void>{
    await Promise.all([
        SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY)
    ])
}