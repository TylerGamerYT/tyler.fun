<script>
  if (window.location.search.includes("preview")) {
    document.getElementById("gamesSection").classList.add("visible");
  }

  function filterGamesAndUsers(query) {
    const q = query.toLowerCase().trim();
    const cleanQ = q.startsWith('@') ? q.slice(1) : q;

    const cards = document.querySelectorAll(".game-card");
    const usersSection = document.getElementById("usersSection");

    let visibleGamesCount = 0;
    let visibleUsersCount = 0;

    cards.forEach((card) => {
      const isUser = card.classList.contains("user-card");
      const title = card.querySelector(".game-title")?.textContent.toLowerCase() || "";
      const desc = card.querySelector(".game-desc")?.textContent.toLowerCase() || "";
      const match = !cleanQ || title.includes(cleanQ) || desc.includes(cleanQ);

      if (isUser) {
        const showUser = q.length > 0 && match;
        card.style.display = showUser ? "" : "none";
        if (showUser) visibleUsersCount++;
      } else {
        card.style.display = match ? "" : "none";
        if (match) visibleGamesCount++;
      }
    });

    usersSection.style.display = visibleUsersCount > 0 ? "block" : "none";

    const totalVisible = visibleGamesCount + visibleUsersCount;
    document.getElementById("noResults").style.display = q && totalVisible === 0 ? "block" : "none";

    document.querySelectorAll(".games-section").forEach((sec) => {
      const anyVisible = [...sec.querySelectorAll(".game-card")].some((c) => c.style.display !== "none");
      sec.style.opacity = anyVisible ? "1" : "0.3";
    });
  }
</script>
