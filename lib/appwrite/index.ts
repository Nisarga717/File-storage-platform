"use server";

import { Client, Account, Databases, Avatars, Storage } from "node-appwrite";
import { appwriteConfig } from "./config";
import { cookies } from "next/headers";

export const createSessionClient = async() => {
    const client = new Client()
    .setEndpoint(appwriteConfig.endpointUrl!)
    .setProject(appwriteConfig.projectId!)
    
    const session = (await cookies()).get('appwrite-session');

    if(!session || !session.value) throw new Error('No Session');

    client.setSession(session.value);

    return {
        get account() {
            return new Account(client);
        },
        get databases() {
            return new Databases(client);
        }
    }
    
};

export const createAdminClient = async() => {

    console.log({
        endpoint: appwriteConfig.endpointUrl,
        project: appwriteConfig.projectId,
        keyPrefix: appwriteConfig.secretKey?.slice(0, 10),
        keyLength: appwriteConfig.secretKey?.length,
    });


    const client = new Client()
    .setEndpoint(appwriteConfig.endpointUrl!)
    .setProject(appwriteConfig.projectId!)
    .setKey(appwriteConfig.secretKey!);

    return {
        get account() {
            return new Account(client);
        },
        get databases() {
            return new Databases(client);
        },
        get storage() {
            return new Storage(client);
        },
        get avatars() {
            return new Avatars(client);
        }
    }
}