import React from "react";
import { assets } from "../assets/assets";
import { motion } from "motion/react";
const Footer = () => {
  return (
    <motion.div
      initial={{ opacity: 0.2, y: 100 }}
      transition={{ duration: 1 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="flex item-center justify-between gap-4 py-3 mt-20"
    >
      <img src={assets.logo} alt="" width={150} />
      <p className="flex-1 border-l border-gray-400 pl-4 text-sm text-gray-500 max-sm:hidden mt-3">
        Copyright @GreatStack.dev | All right reserved.
      </p>
      <div className="flex items-center gap-4">
        <img
          className="hover:scale-[1.5] transition-all duration-300"
          src={assets.facebook_icon}
          alt=""
          width={35}
        />
        <img
          className="hover:scale-[1.5] transition-all duration-300"
          src={assets.twitter_icon}
          alt=""
          width={35}
        />
        <img
          className="hover:scale-[1.5] transition-all duration-300"
          src={assets.instagram_icon}
          alt=""
          width={35}
        />
      </div>
    </motion.div>
  );
};

export default Footer;
