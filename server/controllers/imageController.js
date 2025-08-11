import userModel from "../models/userModel.js";
import FormData from "form-data";
import axios from "axios";
const generateImage = async (req, res) => {
  try {
    const { prompt } = req.body;
    const { id } = req.user;
    const user = await userModel.findById(id);
    if (!user || !prompt) {
      return res
        .status(400)
        .json({ success: false, message: "Missing Details" });
    }
    if (user.creditbalance <= 0) {
      return res
        .status(400)
        .json({
          success: false,
          message: "No credit Balance",
          creditbalance: user.creditbalance,
        });
    }
    const formdata = new FormData();
    formdata.append("prompt", prompt);
    const { data } = await axios.post("https://clipdrop-api.co/text-to-image/v1", formdata, {
      headers: {
        "x-api-key": process.env.CLIPDROP_API,
      },
      responseType: "arraybuffer",
    });

    const base64Image = Buffer.from(data, "binary").toString("base64");
    const resultimage = `data:image/png;base64,${base64Image}`;
    await userModel.findByIdAndUpdate(user._id,{creditbalance: user.creditbalance - 1});
    res.status(200).json({
      success: true,
      message: "Image generated successfully",
      image: resultimage,
      creditbalance: user.creditbalance - 1,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export { generateImage };