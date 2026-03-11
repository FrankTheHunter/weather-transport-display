import styles from "./Header.module.css";

export const Header = ({ children }) => {
  return <h1 className={styles.wrapper}>{children}</h1>;
};
