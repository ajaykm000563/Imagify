import userModel from '../models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import razorpay from 'razorpay';
import transectionModel from '../models/transectionModel.js';

const registerUser = async (req, res) => {
    try{
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({success: false, message: 'Please fill all fields' });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const userData = {name, email, password: hashedPassword};
        const newUser = await userModel(userData);
        const user = await newUser.save();
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.status(200).json({ success: true, user:{name:user.name}, token });
    }
    catch(error){
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please fill all fields' });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: 'User does not exist' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.status(200).json({ success: true, user: { name: user.name }, token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
}

const userCredits = async (req, res) => {
    try{
        const { id } = req.user;
        const user = await userModel.findById(id);
        res.json({ success: true, credits: user.creditbalance, user: { name: user.name } });
    }
    catch(error){
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
}

const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

const paymentRazorpay = async (req, res) => {
    try{
        const {id} = req.user;
        const userId = id;
        const{planId} = req.body;
        const userData = await userModel.findById(userId);
        if(!userId || !planId){
            return res.status(400).json({ success: false, message: "Missing Details"});
        }
        let credits,plan,amount,date;
        switch(planId){
            case 'Basic':
                plan = 'Basic';
                credits = 100;
                amount = 10;
                break;
            case 'Advanced':
                plan = 'Advanced';
                credits = 500;
                amount = 50;
                break;
            case 'Business':
                plan = 'Business';
                credits = 5000;
                amount = 250;
                break;
            default:
                return res.status(400).json({ success: false, message: "Plan not found" });
        }
        date = Date.now();

        const transectionData = {
            userId, plan, amount, credits, date
        }
        const newTransection = await transectionModel.create(transectionData);

        const options = {
            amount: amount * 100, // Amount in paise
            currency: process.env.CURRENCY,
            receipt: newTransection._id,
        };

        await razorpayInstance.orders.create(options , (error,order) => {
            if(error){
                console.error(error);
                return res.status(500).json({ success: false, message: error.message});
            }
            res.status(200).json({ success: true, order });
        });
    }catch(error){
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
}

const verifyRazorpay = async (req, res) => {
    try {
        const { razorpay_order_id } = req.body;
        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);
        if(orderInfo.status === 'paid') {
           const transectionData = await transectionModel.findById(orderInfo.receipt);
           if(transectionData.payment) {
               return res.status(400).json({ success: false, message: "Payment failed" });
           }

           const userData = await userModel.findById(transectionData.userId);
           const creditBalance = userData.creditbalance + transectionData.credits;
           await userModel.findByIdAndUpdate(userData._id, { creditbalance: creditBalance });
           await transectionModel.findByIdAndUpdate(transectionData._id, { payment: true });
           return res.status(200).json({ success: true, message: "Payment verified successfully" });
        }else{
            res.status(400).json({ success: false, message: "Payment not successful" });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
}

export { registerUser, loginUser , userCredits , paymentRazorpay ,verifyRazorpay};