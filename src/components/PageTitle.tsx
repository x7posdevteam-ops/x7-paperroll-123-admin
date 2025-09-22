// import '../styles/tabBar.css';
import PoppinsText from './PoppinsText';

type TitleProps = {
  title: string;
  email?: string;  // (string, optional): The email to display in the title.
};

export default function PageTitle({ title, email }: TitleProps) {
  return (
    <div className="pageTitleContainer">
      <PoppinsText weight="bold" size={'xl'} className={"pageTitle"}>
        {title}
      </PoppinsText>
      <PoppinsText weight="bold" size={'xl'} className={"pageEmail"}>
        {email}
      </PoppinsText>
    </div>
  );
}
