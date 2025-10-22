import supabase from "@/utils/supabase";

export async function signupUser(fullName: string, email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
        email, password,
        options: {
            data: { fullName: fullName }
        },
    });

    if (error) {
        throw error;
    }

    return data;
}


export async function loginUser(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email, password,
    })

    if (error) {
        throw error;
    }

    return data;
}


export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function logoutUser() {
  await supabase.auth.signOut();
}
