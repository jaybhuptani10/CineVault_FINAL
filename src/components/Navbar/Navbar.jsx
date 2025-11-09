import React from "react";
import StaggeredMenu from "../component/StaggeredMenu";
import logo from "../../assets/logo.png";

const Navbar = () => {
  const menuItems = [
    { label: "Home", ariaLabel: "Go to home page", link: "/" },
    { label: "About", ariaLabel: "Learn about us", link: "/about" },
    { label: "Services", ariaLabel: "View our services", link: "/services" },
    { label: "Profile", ariaLabel: "View your profile", link: "/profile" },
  ];

  const socialItems = [
    { label: "Twitter", link: "https://twitter.com" },
    { label: "GitHub", link: "https://github.com" },
    { label: "LinkedIn", link: "https://linkedin.com" },
  ];

  return (
    <div className="fixed top-0 left-0 w-full h-screen z-30 pointer-events-none">
      <StaggeredMenu
        className="pointer-events-none"
        position="right"
        items={menuItems}
        socialItems={socialItems}
        displaySocials={true}
        displayItemNumbering={true}
        menuButtonColor="#fff"
        openMenuButtonColor="#111"
        changeMenuColorOnOpen={true}
        colors={["#000", "#000"]}
        logoUrl={logo}
        accentColor="#ff6b6b"
        onMenuOpen={() => console.log("Menu opened")}
        onMenuClose={() => console.log("Menu closed")}
      />
    </div>
  );
};

export default Navbar;
