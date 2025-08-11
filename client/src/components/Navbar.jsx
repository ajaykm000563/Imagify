import React, { useContext } from "react";
import { assets } from "../assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { motion } from "motion/react";

const Navbar = () => {
  const { user, setShowLogin ,logout,credit} = useContext(AppContext);
  const navigate = useNavigate();
  return (
    <div className="flex justify-between items-center py-4">
      <Link to="/">
        <img src={assets.logo} alt="Logo" className="w-28 sm:w-32 lg:w-40" />
      </Link>
      <div>
        {user ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onHoverStart={() => console.log("hover started!")}
              onClick={() => navigate("/buy")}
              className="flex items-center gap-2 bg-blue-100 px-4 py-1.5 sm:px-6 sm:py-3 rounded-full hover:scale-105 transition-all duration-700"
            >
              <img className="w-5" src={assets.credit_star} alt="" />
              <p className="text-xs sm:text-sm font-medium text-gray-700">
                Credits left : {credit}
              </p>
            </motion.button>

            <p className="text-gray-700  max-sm:hidden pl-4">Hi, {user.name}</p>

            <div className="relative group">
              <img
                className="hover:scale-[1.5] transition-all duration-300 w-10 drop-shadow"
                src={assets.profile_icon}
                alt=""
              />

              <div className="absolute hidden group-hover:block rounded top-0 right-0 z-10 text-black pt-12">
                <ul className="list-none m-0 p-2 bg-white rounded-md text-sm">
                  <li onClick={logout} className="py-1 px-2 cursor-pointer pr-10">Logout</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-5">
            <p onClick={() => navigate("/buy")} className="cursor-pointer">
              Pricing
            </p>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onHoverStart={() => console.log("hover started!")}
              onClick={() => setShowLogin(true)}
              className="bg-zinc-800 text-white py-2 px-7 rounded-full sm:px-10 text-sm"
            >
              Login
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
