let currentPage = 1;
let debounceTimeout = null;

const nameInput = document.getElementById('name');
const paginatedList = document.getElementById('paginated-list');
const paginationContainer = document.getElementById('pagination-container');
const otherNumbers = document.getElementById('otherNumbers');
let pagesNumber = 0;
let moviesList = '';
const itemsPerPage = 10;

nameInput.addEventListener('input', () => {

  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {

    currentPage = 1;
    pagesNumber = 0;
    paginationContainer.classList.add('invisible');
    searchMovie();
  }, 500);

});

function searchMovie() {
  const title = nameInput.value.trim();
  if (!title) return;

  const xhttp = new XMLHttpRequest();
  xhttp.onload = function () {
    displayMovies(xhttp.response);
  };
  xhttp.onerror = function () {
    paginatedList.innerHTML = 'Сталася помилка при запиті. Спробуйте пізніше.';
  };
  xhttp.open(
    'GET',
   `https://www.omdbapi.com/?apikey=3bb01bf0&s=${title}&page=${currentPage}`

  );
  xhttp.send();
}

function displayMovies(response) {
  paginatedList.innerHTML = '';
  try {
    const parsedResponse = JSON.parse(response);
    const moviesResponse = parsedResponse.Search;

    if (!moviesResponse) throw new Error();

    moviesList = moviesResponse;
    moviesResponse.forEach((movie) => {
      paginatedList.innerHTML += `
        <li>
          <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/50"}" alt="poster" width="50">
          <div class="movie-info">
  <p><strong>${movie.Title}</strong> (${movie.Year}) — ${movie.Type === 'movie' ? 'Фільм' : 'Серіал'}</p>
</div>
<button class="details-button" id="${movie.imdbID}">Деталі</button>

        </li>`;
    });

    pagesNumber = Math.ceil(parseInt(parsedResponse.totalResults) / itemsPerPage);
    createPagination(pagesNumber);

  } catch {
    paginatedList.innerHTML = "Нічого не знайдено. Спробуйте іншу назву.";
  }
}

function createPagination(pagesNumber) {
  paginationContainer.classList.remove('invisible');

  const previousBtn = document.getElementById('previous-btn');
  const nextBtn = document.getElementById('next-btn');
  const firstNumbers = document.getElementById('firstNumbers');

  firstNumbers.innerHTML = '';

  for (let i = currentPage; i < currentPage + 5 && i <= pagesNumber; i++) {
    const paginationStart = document.createElement('button');
    paginationStart.id = i;
    paginationStart.innerHTML = i;
    firstNumbers.appendChild(paginationStart);
  }

  currentPage <= pagesNumber - 6
    ? otherNumbers.classList.remove('invisible')
    : otherNumbers.classList.add('invisible');
  previousBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === pagesNumber;
}




document.getElementById('paginated-list').addEventListener('click', showDetails);
document.getElementById('previous-btn').addEventListener('click', () => {
  currentPage--;
  searchMovie();
});
document.getElementById('next-btn').addEventListener('click', () => {
  currentPage++;
  searchMovie();
});
document.getElementById('first-page').addEventListener('click', () => {
  currentPage = 1;
  searchMovie();
});
document.getElementById('last-page').addEventListener('click', () => {
  currentPage = pagesNumber;
  searchMovie();
});
document.getElementById('pagination-numbers').addEventListener('click', (evt) => {
  const btnId = parseInt(evt.target.id);
  if (!isNaN(btnId)) {
    currentPage = btnId;
    searchMovie();
  }
});

function showDetails(evt) {
  if (evt.target.tagName === 'BUTTON') {
    const filmId = evt.target.id;
    const filmToShow = moviesList.find((film) => film.imdbID === filmId);
    buildModal(filmToShow);
  }
}

const modal = document.getElementById('myModal');
const span = document.getElementsByClassName('close')[0];

function buildModal(film) {
  modal.style.display = 'block';
  const modalInner = document.getElementById('modalInner');
  modalInner.innerHTML = `
    <div class="poster">
        <img src="${film.Poster}" alt="">
    </div>
    <div class="title">
        <p><strong>Назва:</strong> ${film.Title}</p>
    </div>
    <div class="type">
        <p><strong>Тип:</strong> ${film.Type === 'movie' ? 'Фільм' : 'Серіал'}</p>
    </div>
    <div class="year">
        <p><strong>Рік:</strong> ${film.Year}</p>
    </div>
  `;
}

span.onclick = function () {
  modal.style.display = 'none';
};
window.onclick = function (event) {
  if (event.target === modal) {
    modal.style.display = 'none';
  }
};
