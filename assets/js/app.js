
const cl = console.log;

const spinner = document.getElementById('spinner')
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const postContainer = document.getElementById('postContainer')

const BASE_URL = 'https://crud-post-90855-default-rtdb.firebaseio.com'
const POSTS_URL = `${BASE_URL}/posts.json`;

function snackBar(msg, icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
        })
    }

let postsArr = []

async function makeApiCall(api_url, method_name, msgBody = null){
    msgBody = msgBody ? JSON.stringify(msgBody) : null
    spinner.classList.remove('d-none')
    const config ={
        method : method_name,
        body : msgBody,
        headers : {
            auth : 'TOKEN from LS'
        }   
    }

  try{let res = await fetch(api_url, config)
     let data = await res.json()
     if(!res.ok){
        let err = data.error || res.statusText || "Something went wrong"
        throw new Error(err)
     }
     return data
   }
   catch(err){
        snackBar(err, 'error')
   }
   finally{
    spinner.classList.add('d-none')
   }
 } 
 
 function createPostsArr(arr){
    let result = ''
    for(let i=arr.length-1; i>=0; i--){
        result += `
              <div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>
                            ${arr[i].title}
                        </h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">
                       ${arr[i].body}
                        </p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">Edit</button>
                        <button 
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div> `
    }
    postContainer.innerHTML = result;
 }

async function fetchPosts() {
    let data = await makeApiCall(POSTS_URL, "GET")
    cl(data)
    for(const key in data){ 
        postsArr.push({...data[key], id : key})
        cl(postsArr)
    }
    createPostsArr(postsArr)
}

fetchPosts()
 
async function onPostSubmit(eve){
    eve.preventDefault()
    let newObj = {
        title : titleControl.value ,
        body : bodyControl.value ,
        userId : userIdControl.value
    }
   let data = await makeApiCall(POSTS_URL, "POST", newObj)
   cl(data)
   postForm.reset()
   let col = document.createElement('div')
   col.className = 'col-md-4 mb-4'
   col.id = data.name
   col.innerHTML = `
          <div class="card h-100">
                    <div class="card-header">
                        <h3>
                           ${newObj.title}
                        </h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">
                        ${newObj.body}
                        </p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button 
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">Edit</button>
                        <button
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>`
  postContainer.prepend(col); 
  snackBar(`The new Post with Id ${col.id} is added successfully !!!`, 'success')             

}

async function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}.json`
   let res = await makeApiCall(EDIT_URL, "GET")
    titleControl.value = res.title
    bodyControl.value = res.body
    userIdControl.value = res.userId
    addPostBtn.classList.add('d-none')
    updatePostBtn.classList.remove('d-none')
    snackBar(`The Post with Id ${EDIT_ID}, is patched successfully !!!`, 'success')
}

async function onPostUpdate(){
    let UPDATED_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`

   let res = await makeApiCall(UPDATE_URL, "PATCH", UPDATED_OBJ)
   postForm.reset()
  let col = document.getElementById(UPDATE_ID)
  cl(col)
  col.querySelector('.card-header h3').innerText = UPDATED_OBJ.title
  col.querySelector('.card-body p').innerText = UPDATED_OBJ.body    
 addPostBtn.classList.remove('d-none')
 updatePostBtn.classList.add('d-none')
 snackBar(`The post with id ${UPDATE_ID}, is updated successfully !!!`, 'success')
}

async function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id;

    let result = await Swal.fire({
        title: `Do you want to remove the post with id ${REMOVE_ID}?`,
        showCancelButton: true,
        confirmButtonText: "Yes",
        cancelButtonText: "Cancel"
    });

    if(result.isConfirmed){
        let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}.json`;

        await makeApiCall(REMOVE_URL, "DELETE");

        ele.closest('.col-md-4').remove();

        snackBar(`The Post with Id ${REMOVE_ID} removed successfully !!!`, 'success');
    }
}

postForm.addEventListener("submit", onPostSubmit)
updatePostBtn.addEventListener("click", onPostUpdate)






