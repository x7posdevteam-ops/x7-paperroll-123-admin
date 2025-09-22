import AppLogo from "./AppLogo";
import PoppinsText from "./PoppinsText";

export function renderPageHeader(name: string | null) {
  return (
    <div className="pageTopTitleContainer">
      <AppLogo />
      <PoppinsText className={"pageName"}>{name}</PoppinsText>
    </div>
  );
}