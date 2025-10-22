import supabase from "../utils/supabase";
import { Business } from "@/shared/schema";
import { getCurrentUser } from "./supabseAuth";
// Local key for selected business
const SELECTED_BUSINESS_KEY = "invoice_selected_business_id";

/**
 * Create a new business in Supabase
 */
export async function addBusiness(business: Business): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("User not logged in");
  const businessWithUser = { ...business, user_id: user.id };

  const { error } = await supabase.from("businesses").insert(businessWithUser);
  if (error) throw error;
}

/**
 * Load all businesses from Supabase
 */
export async function loadBusinesses(): Promise<Business[]> {
  const user = await getCurrentUser();
  if (!user) throw new Error("User not logged in");

  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

/**
 * Update a business in Supabase (auto-save style)
 */
export async function updateBusiness(updatedBusiness: Business): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("User not logged in");

  const { error } = await supabase
    .from("businesses")
    .update(updatedBusiness)
    .eq("id", updatedBusiness.id)
    .eq("user_id", user.id);
  if (error) throw error;
}

/**
 * Delete a business
 */
export async function deleteBusiness(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("User not logged in");

  const { error } = await supabase
    .from("businesses")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
}

/**
 * Handle selected business
 */
export function saveSelectedBusinessId(id: string): void {
  try {
    localStorage.setItem(SELECTED_BUSINESS_KEY, id);
  } catch (error) {
    console.error("Failed to save selected business ID:", error);
  }
}

export function loadSelectedBusinessId(): string | null {
  try {
    return localStorage.getItem(SELECTED_BUSINESS_KEY);
  } catch (error) {
    console.error("Failed to load selected business ID:", error);
  }
  return null;
}
