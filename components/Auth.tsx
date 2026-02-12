import { useEffect, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import Constants from "expo-constants";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Auth () {
    const [userInfo, setUserInfo] = useState<any>(null);
    const [isSigningIn, setIsSigningIn] = useState(false);
    const isExpoGo = Constants.appOwnership === "expo";
    const signedUser = userInfo?.data?.user ?? userInfo?.user ?? null;
    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    
    //Verificar si hay datos almacenados de un usuario en AsyncStorage
    const checkStoredUserinfo = async () => {
        try {
            const storedUserInfo = await AsyncStorage.getItem("userInfo");
            if (storedUserInfo) {
                setUserInfo(JSON.parse(storedUserInfo));
            }
        } catch (error) {
            console.error("Error al cargar userInfo desde AsyncStorage:", error);
        }
    };


    useEffect(() => {
        if (!webClientId) {
            console.warn("Falta EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID en variables de entorno");
            return;
        }

        GoogleSignin.configure({
            scopes: ["https://www.googleapis.com/auth/drive.readonly"],
            webClientId,
        });
        checkStoredUserinfo();
    }, [webClientId]);


 const handleGoogleSignIn = async () => {
            if (isSigningIn) {
                return;
            }

            if (!webClientId) {
                Alert.alert("Google Sign-In", "Falta configurar EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID");
                return;
            }

            setIsSigningIn(true);
            try {
                await GoogleSignin.hasPlayServices();
                const signInResult = await GoogleSignin.signIn();
                const signedInUser = (signInResult as any)?.data?.user ?? (signInResult as any)?.user;

                if (!signedInUser) {
                    Alert.alert("Google Sign-In", "Inicio de sesión cancelado");
                    return;
                }

                setUserInfo(signInResult);
                console.log(JSON.stringify(signInResult, null, 2));
                // Almacenar userInfo en AsyncStorage
                try {
                await AsyncStorage.setItem("userInfo", JSON.stringify(signInResult));
                } catch (storageError) {
                    console.error("Error al guardar userInfo en AsyncStorage:", storageError);
                }
                Alert.alert("Google Sign-In", "Inicio de sesión exitoso");
            } catch (error: any) {
                if (error.code === statusCodes.SIGN_IN_CANCELLED) {
                    Alert.alert("Google Sign-In", "Inicio de sesión cancelado");
                } else if (error.code === statusCodes.IN_PROGRESS) {
                    Alert.alert("Google Sign-In", "Ya hay un inicio de sesión en progreso");
                } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                    Alert.alert("Google Sign-In", "Google Play Services no está disponible o está desactualizado");
                } else {
                    const message = error?.message ?? "Error desconocido";
                    const code = error?.code ? ` (${error.code})` : "";
                    Alert.alert("Google Sign-In", `Error${code}: ${message}`);
                    console.error("Google Sign-In error:", error);
                }
            } finally {
                setIsSigningIn(false);
            }
        }

    const handleSignOut = async () => {
        try {
            await GoogleSignin.signOut();
            setUserInfo(null);
            await AsyncStorage.removeItem("userInfo");
            Alert.alert("Google Sign-In", "Sesión cerrada");
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
            Alert.alert("Google Sign-In", "No se pudo cerrar sesión");
        }
    };

return (
    <View style={styles.container}>
        {userInfo && userInfo.type !== "cancelled" ? (
            <>
                <Text style={styles.userText}>
                    Sesión iniciada: {userInfo?.data?.user?.email ?? userInfo?.user?.email ?? "Desconocido"}
                </Text>
                {signedUser?.photo ? (
                    <Image
                        source={{ uri: signedUser.photo }}
                        style={styles.profileImage}
                    />
                ) : null}
            </>
        ) : null}

        {userInfo && userInfo.type !== "cancelled" ? (
            <Pressable
                style={styles.logoutButton}
                onPress={handleSignOut}
            >
                <Text style={styles.logoutText}>Cerrar sesión</Text>
            </Pressable>
        ) : (
            <Pressable
                style={styles.googleButton}
                disabled={isSigningIn}
                onPress={handleGoogleSignIn}
            >
                <View style={styles.iconContainer}>
                    <Image
                        source={{ uri: "https://www.gstatic.com/images/branding/product/1x/googleg_32dp.png" }}
                        style={styles.iconImage}
                    />
                </View>
                <Text style={styles.buttonText}>{isSigningIn ? "Iniciando..." : "Continuar con Google"}</Text>
            </Pressable>
        )}
    </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 12,
    },
    userText: {
        color: "#202124",
        fontSize: 14,
    },
    profileImage: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignSelf: "center",
    },
    googleButton: {
        height: 48,
        borderWidth: 1,
        borderColor: "#dadce0",
        borderRadius: 8,
        backgroundColor: "#ffffff",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
        gap: 10,
    },
    iconContainer: {
        width: 20,
        height: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    iconImage: {
        width: 18,
        height: 18,
    },
    buttonText: {
        color: "#3c4043",
        fontSize: 16,
        fontWeight: "500",
    },
    logoutButton: {
        height: 44,
        borderRadius: 8,
        backgroundColor: "#202124",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
    },
    logoutText: {
        color: "#ffffff",
        fontSize: 15,
        fontWeight: "600",
    },
});
