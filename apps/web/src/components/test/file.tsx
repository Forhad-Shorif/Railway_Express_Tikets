  const uploadToImgBB = async (file: File): Promise<string> => {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      throw new Error("Missing NEXT_PUBLIC_IMGBB_API_KEY");
    }

    const imgbbData = new FormData();
    imgbbData.append("image", file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: imgbbData,
    });

    const data = await res.json();
    if (!data?.success || !data?.data?.display_url) {
      throw new Error("ImgBB image upload failed");
    }

    return String(data.data.display_url);
  };
