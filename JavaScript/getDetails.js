const params = new URL(location.href).searchParams;
const productId = params.get('productId');
let quantity = document.getElementById("productCount");
getData()
async function getData(){
    try {
        let response = await fetch('json/products.json');
        let json = await response.json();
        let product = json.find(item => item.id == productId); 

        if (product) {
            displayDetails(product);
        } else {
            console.error('Product not found');
        }
    } catch (error) {
        console.error('Error fetching the data', error);
    }
}
function displayDetails(product){
    let productDetails = document.getElementsByClassName('productDetails')[0];
    productDetails.setAttribute("data-id",product.id)
    document.getElementById("product_image").src = product.images[0];
    document.querySelector(".category_name").innerHTML = product.category;
    document.querySelector(".product_name").innerHTML = product.name;
    document.querySelector(".product_price").innerHTML = product.price;
    document.querySelector(".product_des").innerHTML = product.description;
    const linkAdd = document.getElementById("btn_add");
    linkAdd.addEventListener('click', function(event) {
        event.preventDefault();
        addToCart(product.id , parseInt(quantity.value) || 1); 
        showToast();
    });
}

function showToast(message = 'Item added to cart!', isError = false) {
    const toastOverlay = document.getElementById("toast-overlay");
    const toastMessage = toastOverlay.querySelector('h4');
    const checkIcon = document.getElementById("checkIcon");
    
    // Set message
    toastMessage.textContent = message;
    
    // Update classes based on message type
    toastOverlay.className = 'toast-overlay';
    if (isError) {
        toastOverlay.classList.add('error');
        checkIcon.style.display = 'none';
    } else {
        toastOverlay.classList.add('success');
        checkIcon.style.display = 'block';
        showCheckAnimation();
    }
    
    // Show the toast
    toastOverlay.classList.add("show");
    
    // Hide after delay
    setTimeout(() => {
        toastOverlay.classList.remove("show");
        if (!isError) {
            showCart();
        }
    }, 1500);
}

function showCart(){
    let body = document.querySelector('body');
    body.classList.add('showCart');
}

function showCheckAnimation(){
    const checkIconContainer = document.getElementById('checkIcon');
     checkIconContainer.innerHTML = '';
     const newCheckIcon = document.createElement('div');
     newCheckIcon.style.width = '100px';
     newCheckIcon.style.height = '100px';
     checkIconContainer.appendChild(newCheckIcon);
 
     lottie.loadAnimation({
         container: newCheckIcon,
         renderer: 'svg',
         loop: false,
         autoplay: true,
         path: 'json/Animation check.json' 
     });
}
document.getElementById("minus").addEventListener("click", function() {
    let value = parseInt(quantity.value) || 1; 
    if (value > 1) {
      quantity.value = value - 1;
    }
  });

document.getElementById("plus").addEventListener("click", function() {
    let value = parseInt(quantity.value) || 1; 
    if (value < 999) {
      quantity.value = value + 1;
    }
  });

document.getElementById("add-bulk").addEventListener("click", function() {
    const bulkCount = parseInt(document.getElementById("bulkCount").value) || 1;
    if (bulkCount > 0 && bulkCount <= 5) {
        addToCart(product.id, bulkCount);
        showToast(`Added ${bulkCount} items to cart!`);
    } else {
        showToast('Please enter a quantity between 1 and 5', true);
    }
});
