exports.createBooking = async (req,res) =>{

    try{

        const { userId, serviceID, quantity } = req.body;

        // fetch the service details to calculate the price (crucial step)

        const serviceDetails = await Service.findById(serviceID);
        if(!serviceDetails){
            return res.status(404).json({ message: 'Service not found' });
        }

        //calculate the final price based on the service model's logic
        const finalPrice = serviceDetails.basePrice * quantity;

        // create and save the new userservice record

        const newBooking = userService({
            user: userId,
            service: serviceID,
            finalPrice: finalPrice,

        });

        await newBooking.save();
        res.status(201).json({ success: true, data: newBooking });

    }catch (error) {
        res.status(500).json({ message: 'Error creating booking', error: error.message });
    }

};