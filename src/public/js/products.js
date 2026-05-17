console.log("Products frontend javascript file");

$(function () {
    $(".product-collection").on("change", () => {
        const selectedValue = $(".product-collection").val();
        const sizeDefaults = {
            JERSEYS: { type: "CLOTHING_ALPHA", sizes: "S,M,L,XL,XXL" },
            WINDBREAKERS: { type: "CLOTHING_NUMERIC", sizes: "90,95,100,105,110" },
            BALLS: { type: "BALL", sizes: "4,5" },
            BOOTS: { type: "SHOES", sizes: "250,255,260,265,270,275,280" },
            OTHER: { type: "NONE", sizes: "" },
        };
        const selectedDefault = sizeDefaults[selectedValue];
        $(".product-size-type").val(selectedDefault.type);
        $(".product-sizes").val(selectedDefault.sizes);
    });
    $(".product-collection").trigger("change");

    $("#process-btn").on("click", () => {
        $(".dish-container").slideToggle(500);
        $("#process-btn").css("display", "none");
    });
    $("#cancel-btn").on("click", () => {
        $(".dish-container").slideToggle(100);
        $("#process-btn").css("display", "flex");
    });

    $(".new-product-status").on("change", async function(e) {
        const id = e.target.id;
        const productStatus = $(`#${id}.new-product-status`).val();
        
        try {
            const response = await axios.post(`/admin/product/${id}`, {productStatus: productStatus}),
            result =  response.data;
            console.log("response:", result);
            if(result.data) {
                console.log( "Product updated");
                $(".new-product-status").blur();
            } else alert("Product update failed");


        } catch(err) {
            console.log(err);
            alert("Product update failed");
        }
    });
});

function validateForm() {
    const productName = $(".product-name").val(),
      productPrice = $(".product-price").val(),
      productLeftCount = $(".product-left-count").val(),
      productCollection = $(".product-collection").val(),
      productSizeType = $(".product-size-type").val(),
      productSizes = $(".product-sizes").val(),
      productDesc = $(".product-desc").val(),
      productStatus = $(".product-status").val();
    
    if (
      productName === "" ||
      productPrice === "" ||
      productLeftCount === "" ||
      productCollection === "" ||
      productSizeType === "" ||
      productDesc === "" ||
      productStatus === ""   
    ) {
        alert (" Please insert all details");
        return false;
    }
    if (productSizeType !== "NONE" && productSizes === "") {
        alert("Please insert available product sizes");
        return false;
    }
    return true;
}

function previewFileHandler(input, order) {
    const imgClassName = input.className, 
      file = $(`.${imgClassName}`).get(0).files[0],
      fileType = file['type'],
      validImageType = ["image/jpg", "image/jpeg", "image/png"];

    if (!validImageType.includes(fileType)) {
        alert("Please insert only jpg, jpeg and png!");
    } else {
        if (file) {
            const reader = new FileReader();
            reader.onload = function() {
                $(`#image-section-${order}`).attr("src", reader.result);
            };
            reader.readAsDataURL(file);
        }
    }
}
