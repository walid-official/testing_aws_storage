import { Router } from "express";
import multer from "multer";
import { s3 } from "../utils/s3";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload", upload.single("file"), async (req, anyRes) => {
  try {
    if (!req.file) {
      return anyRes.status(400).json({ message: "No file provided" });
    }

    const file = req.file;

    const params = {
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: `uploads/${Date.now()}-${file.originalname}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      // ACL: "public-read"
    };

    const uploaded = await s3.upload(params).promise();

    return anyRes.json({
      message: "Image uploaded successfully!",
      url: uploaded.Location
    });

  } catch (error: any) {
    return anyRes.status(500).json({ error: error.message });
  }
});

export default router;
