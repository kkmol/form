const regex = /^[A-CEGHJ-PR-TW-Z]{2}(?:\s*\d){6}\s*[A-D]$/i;
console.log(regex.test("AB 12 34 56 C"));
