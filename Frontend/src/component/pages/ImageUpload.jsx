function ImageUpload({ images = [], onChange }) {
  const imageList = Array.isArray(images) ? images : [];

  function updateImage(index, value) {
    onChange(imageList.map((image, imageIndex) =>
      imageIndex === index ? value : image
    ));
  }

  function addImage() {
    if (imageList.length < 5) {
      onChange([...imageList, ""]);
    }
  }

  function removeImage(index) {
    const updatedImages = imageList.filter((_, imageIndex) => imageIndex !== index);
    onChange(updatedImages.length ? updatedImages : [""]);
  }

  return (
    <fieldset className="image-upload">
      <legend>Listing Images (1–5)</legend>
      <p>Enter public HTTP or HTTPS image URLs. Add at least one image.</p>

      <div className="image-upload-grid">
        {imageList.map((image, index) => (
          <div className="image-url-field" key={index}>
            <label
              htmlFor={`listing-image-${index}`}
              className="form-label"
            >
              Image URL {index + 1}
            </label>
            <input
              className="form-control"
              id={`listing-image-${index}`}
              type="url"
              value={image}
              onChange={(event) => updateImage(index, event.target.value)}
              placeholder="https://example.com/image.jpg"
              required
            />
            {image && (
              <div className="image-preview-card">
                <img
                  src={image}
                  alt={`Listing preview ${index + 1}`}
                  className="image-preview"
                />
                <button
                  className="image-remove-button"
                  type="button"
                  onClick={() => removeImage(index)}
                >
                  Remove image
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        className="ut-btn ut-btn-outline image-add-button"
        type="button"
        onClick={addImage}
        disabled={imageList.length >= 5}
      >
        Add another image
      </button>
    </fieldset>
  );
}

export default ImageUpload;
