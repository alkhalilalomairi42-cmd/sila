import { redirect } from "next/navigation";
import { homePathFor, requireProfile } from "@/lib/dal/session";

/** The front door: sends each signed-in user to where they belong. */
const HomePage = async () => {
  const profile = await requireProfile();
  redirect(homePathFor(profile));
};

export default HomePage;
