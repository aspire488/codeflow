// data/quizDB.js - Quiz database for CodeFlow

const QUIZ_DB = {
  // C PROGRAMMING QUIZZES
  "c-basics": [
    {
      question: "What is the correct way to include a header file in C?",
      options: ["#include <stdio.h>", "include <stdio.h>", "#include 'stdio.h'", "import stdio.h"],
      correct: 0,
      explanation: "#include <stdio.h> is the correct preprocessor directive to include standard I/O functions."
    },
    {
      question: "Which of the following is the correct main function signature?",
      options: ["string main()", "void main()", "main()", "int main(void)"],
      correct: 3,
      explanation: "int main(void) is the standard signature: main returns an int. int main() also works in practice, but string main() is never valid because main must return int."
    },
    {
      question: "What does return 0; indicate in the main function?",
      options: ["Program error", "Successful execution", "Program termination", "Memory allocation"],
      correct: 1,
      explanation: "return 0; indicates successful program execution to the operating system."
    }
  ],

  "variables": [
    {
      question: "Which data type is used to store decimal numbers in C?",
      options: ["int", "char", "float", "void"],
      correct: 2,
      explanation: "float data type stores floating-point (decimal) numbers."
    },
    {
      question: "What is the output of: printf(\"%d\", sizeof(int)); (assuming 4-byte int)",
      options: ["4", "2", "8", "1"],
      correct: 0,
      explanation: "sizeof(int) returns the size of int in bytes, typically 4 on modern systems."
    },
    {
      question: "Which format specifier is used for printing float values?",
      options: ["%d", "%c", "%f", "%s"],
      correct: 2,
      explanation: "%f is used for float and double values in printf."
    }
  ],

  "operators": [
    {
      question: "What is the result of 7 % 3 in C?",
      options: ["2", "2.33", "21", "1"],
      correct: 3,
      explanation: "7 divided by 3 gives quotient 2 and remainder 1, so 7 % 3 = 1."
    },
    {
      question: "Which operator has higher precedence: * or +?",
      options: ["*", "+", "Same precedence", "Depends on context"],
      correct: 0,
      explanation: "Multiplication (*) has higher precedence than addition (+)."
    },
    {
      question: "What does the ++ operator do?",
      options: ["Divide by 2", "Multiply by 2", "Increment by 1", "Decrement by 1"],
      correct: 2,
      explanation: "++ is the increment operator that increases the value by 1."
    }
  ],

  "input-output": [
    {
      question: "What must precede a variable name in scanf() for an int?",
      options: ["Nothing", "* (dereference operator)", "& (address-of operator)", "# (hash symbol)"],
      correct: 2,
      explanation: "scanf() needs the variable's address, so use & (e.g. scanf(\"%d\", &x)). Arrays and strings are the exception because the array name already acts as an address."
    },
    {
      question: "Which function is used for formatted output in C?",
      options: ["scanf()", "printf()", "gets()", "puts()"],
      correct: 1,
      explanation: "printf() is used for formatted output to the console."
    },
    {
      question: "What does scanf() return?",
      options: ["void", "Number of successfully read items", "The input value", "Error code"],
      correct: 1,
      explanation: "scanf() returns the number of input items successfully read and assigned."
    }
  ],

  "conditionals": [
    {
      question: "What is wrong with: if (x = 5)?",
      options: ["Missing braces", "Wrong operator", "Missing semicolon", "Wrong syntax"],
      correct: 1,
      explanation: "= is assignment operator. Should be == for comparison."
    },
    {
      question: "How many else statements can follow an if?",
      options: ["0", "1", "Multiple with else if", "Unlimited"],
      correct: 1,
      explanation: "Only one else may follow an if, and it must come last. You can chain many else if clauses before it, but they are not else statements."
    },
    {
      question: "What executes when all if conditions are false?",
      options: ["Nothing", "else block", "default case", "Error"],
      correct: 1,
      explanation: "The else block executes when all if/else if conditions are false."
    }
  ],

  "switch-case": [
    {
      question: "What happens if break is missing in switch?",
      options: ["Error", "Fall-through to next case", "Default executes", "Program exits"],
      correct: 1,
      explanation: "Without break, execution continues to the next case (fall-through)."
    },
    {
      question: "Which keyword handles unmatched values in switch?",
      options: ["case", "break", "default", "else"],
      correct: 2,
      explanation: "default case executes when no case value matches the switch expression."
    },
    {
      question: "Can switch work with float values?",
      options: ["Yes", "No", "Only with casting", "Only positive floats"],
      correct: 1,
      explanation: "Switch requires integer or character values, not float."
    }
  ],

  "loops": [
    {
      question: "How many times does for(i=0; i<5; i++) execute?",
      options: ["4", "5", "6", "Infinite"],
      correct: 1,
      explanation: "i starts at 0, executes while i<5, so i=0,1,2,3,4 (5 times)."
    },
    {
      question: "Which loop executes at least once?",
      options: ["for", "while", "do-while", "All of them"],
      correct: 2,
      explanation: "do-while executes the body once before checking the condition."
    },
    {
      question: "What does continue statement do?",
      options: ["Exit loop", "Skip current iteration", "Restart loop", "Pause execution"],
      correct: 1,
      explanation: "continue skips the rest of current iteration and moves to next iteration."
    }
  ],

  "functions": [
    {
      question: "What is function prototype?",
      options: ["Function definition", "Function declaration", "Function call", "Return statement"],
      correct: 1,
      explanation: "Function prototype is the declaration that tells compiler about function signature."
    },
    {
      question: "Can functions return multiple values?",
      options: ["Yes, directly", "No, but can use pointers", "Only with arrays", "Only with structures"],
      correct: 1,
      explanation: "Functions can return only one value, but pointers can modify multiple values."
    },
    {
      question: "What happens if function has no return statement?",
      options: ["Error", "Returns 0", "Returns garbage", "Returns void"],
      correct: 2,
      explanation: "Non-void functions without return statement return garbage value."
    }
  ],

  "recursion": [
    {
      question: "What is base case in recursion?",
      options: ["First call", "Last call", "Termination condition", "Recursive call"],
      correct: 2,
      explanation: "Base case is the condition that stops the recursion."
    },
    {
      question: "What happens without base case?",
      options: ["Function returns 0", "Stack overflow", "Compilation error", "Infinite loop"],
      correct: 1,
      explanation: "Without base case, recursion never stops, causing stack overflow."
    },
    {
      question: "Is factorial recursive by nature?",
      options: ["Yes", "No", "Sometimes", "Depends on implementation"],
      correct: 0,
      explanation: "Factorial can be defined recursively: n! = n × (n-1)!"
    }
  ],

  "arrays": [
    {
      question: "What is the first index of an array?",
      options: ["-1", "0", "1", "Size-1"],
      correct: 1,
      explanation: "Arrays are zero-based, so first element is at index 0."
    },
    {
      question: "Can array size be negative?",
      options: ["Yes", "No", "Only in dynamic arrays", "Only in structures"],
      correct: 1,
      explanation: "Array size must be positive constant in C."
    },
    {
      question: "What happens when accessing array[size]?",
      options: ["Error", "Garbage value", "Undefined behavior", "Zero"],
      correct: 2,
      explanation: "Accessing beyond array bounds causes undefined behavior."
    }
  ],

  "multidimensional-arrays": [
    {
      question: "How to access element at row 2, column 3?",
      options: ["array[2][3]", "array[3][2]", "array[1][2]", "array[2][2]"],
      correct: 0,
      explanation: "Arrays are zero-based, so row 2 is index 2, column 3 is index 3."
    },
    {
      question: "In int arr[3][4], what does arr[1] represent?",
      options: ["First element", "Second row", "Memory address", "Error"],
      correct: 1,
      explanation: "arr[1] is the entire second row (index 1) of the 2D array."
    },
    {
      question: "Which dimension can be omitted in initialization?",
      options: ["First", "Second", "Both", "None"],
      correct: 0,
      explanation: "First dimension can be omitted, second cannot: int arr[][3] = {...};"
    }
  ],

  "string-basics": [
    {
      question: "What terminates a C string?",
      options: ["Space", "Newline", "Null character \\0", "EOF"],
      correct: 2,
      explanation: "C strings are null-terminated, ending with '\\0' character."
    },
    {
      question: "Which is a valid way to declare a string variable in C?",
      options: ["string str;", "char str[20];", "str = \"text\";", "String str;"],
      correct: 1,
      explanation: "C has no built-in string type. A string is a char array (e.g. char str[20];) or a char pointer to a string literal."
    },
    {
      question: "What is string literal?",
      options: ["Variable name", "String in quotes", "Function name", "Header file"],
      correct: 1,
      explanation: "String literal is text enclosed in double quotes, like \"Hello\"."
    }
  ],

  "string-functions": [
    {
      question: "What does strcmp() return for equal strings?",
      options: ["-1", "0", "1", "Length difference"],
      correct: 1,
      explanation: "strcmp() returns 0 when strings are identical."
    },
    {
      question: "Which function limits how many characters are copied?",
      options: ["strcpy()", "strncpy()", "Both", "Neither"],
      correct: 1,
      explanation: "strncpy() copies at most n characters, but it does not add a '\0' if the source is n or longer, so you must terminate the result yourself. strcpy() has no length limit at all."
    },
    {
      question: "What does strlen() return?",
      options: ["String size in memory", "Length excluding null terminator", "Length including null terminator", "Number of words"],
      correct: 1,
      explanation: "strlen() returns the number of characters before the null terminator."
    }
  ],

  "pointers": [
    {
      question: "What does &x return?",
      options: ["Value of x", "Address of x", "Pointer to x", "Reference to x"],
      correct: 1,
      explanation: "& is the address-of operator, returning memory address of x."
    },
    {
      question: "What does *ptr do?",
      options: ["Declare pointer", "Get address", "Dereference pointer", "Multiply"],
      correct: 2,
      explanation: "*ptr accesses the value at the memory address stored in ptr."
    },
    {
      question: "Can pointers store addresses of different types?",
      options: ["Yes, always", "No, never", "With casting", "Only same type"],
      correct: 2,
      explanation: "Pointers can point to different types with explicit casting, but it's risky."
    }
  ],

  "pointer-arithmetic": [
    {
      question: "If int *p = &arr[0], what does p + 2 point to?",
      options: ["arr[1]", "arr[2]", "arr[3]", "Invalid"],
      correct: 1,
      explanation: "p + 2 points to arr[2] (moves 2 * sizeof(int) = 8 bytes)."
    },
    {
      question: "What is pointer arithmetic based on?",
      options: ["Variable name", "Data type size", "Memory address", "Array index"],
      correct: 1,
      explanation: "Pointer arithmetic moves by the size of the data type being pointed to."
    },
    {
      question: "Can you subtract pointers?",
      options: ["Yes", "No", "Only same type", "Only different arrays"],
      correct: 0,
      explanation: "Pointer subtraction gives the number of elements between pointers."
    }
  ],

  "pointers-and-arrays": [
    {
      question: "When is array name NOT a pointer?",
      options: ["In function calls", "When using sizeof", "In assignments", "Never"],
      correct: 1,
      explanation: "sizeof(arr) gives array size, not pointer size. Array name is pointer otherwise."
    },
    {
      question: "What does *(arr + i) equal to?",
      options: ["arr[i]", "arr + i", "&arr[i]", "arr[i] + i"],
      correct: 0,
      explanation: "*(arr + i) is equivalent to arr[i] due to pointer arithmetic."
    },
    {
      question: "How are arrays passed to functions?",
      options: ["By value", "By reference", "As a pointer to the first element", "As a full copy of the array"],
      correct: 2,
      explanation: "C passes a pointer to the first element, and that pointer is passed by value. The function can change the array's elements through it, but C has no true pass-by-reference."
    }
  ],

  "structures": [
    {
      question: "How to access structure member?",
      options: ["struct->member", "struct.member", "struct[member]", "member.struct"],
      correct: 1,
      explanation: "Dot operator (.) accesses structure members."
    },
    {
      question: "Can structures contain different data types?",
      options: ["Yes", "No", "Only same type", "Only primitive types"],
      correct: 0,
      explanation: "Structures can contain different data types - that's their purpose."
    },
    {
      question: "What is structure padding?",
      options: ["Memory waste", "Memory alignment", "Data compression", "Error handling"],
      correct: 1,
      explanation: "Structure padding aligns members for efficient memory access."
    }
  ],

  "nested-structures": [
    {
      question: "Access nested structure member?",
      options: ["outer.inner.member", "outer->inner->member", "inner.outer.member", "member.inner.outer"],
      correct: 0,
      explanation: "Use multiple dot operators: outer.inner.member"
    },
    {
      question: "When to use nested structures?",
      options: ["Simple data", "Hierarchical data", "Single values", "Primitive types"],
      correct: 1,
      explanation: "Nested structures represent hierarchical or complex data relationships."
    },
    {
      question: "Can nested structures be initialized?",
      options: ["Yes", "No", "Only outer", "Only inner"],
      correct: 0,
      explanation: "Nested structures can be initialized with nested curly braces."
    }
  ],

  "array-of-structures": [
    {
      question: "Access title of first book in array?",
      options: ["books.title[0]", "books[0].title", "books[title][0]", "title.books[0]"],
      correct: 1,
      explanation: "books[0].title accesses title member of first structure in array."
    },
    {
      question: "What is array of structures useful for?",
      options: ["Single record", "Multiple records", "Memory saving", "Fast access"],
      correct: 1,
      explanation: "Arrays of structures store multiple related records efficiently."
    },
    {
      question: "How to initialize array of structures?",
      options: ["{val1, val2}", "{{val1, val2}, {val3, val4}}", "[val1, val2]", "val1, val2"],
      correct: 1,
      explanation: "Use nested braces: {{member1, member2}, {member1, member2}}"
    }
  ],

  "unions": [
    {
      question: "Union size equals?",
      options: ["Sum of all members", "Size of smallest member", "Size of largest member", "Fixed 4 bytes"],
      correct: 2,
      explanation: "Union size equals the size of its largest member."
    },
    {
      question: "How many union members can hold valid data simultaneously?",
      options: ["All", "One", "Half", "Depends on size"],
      correct: 1,
      explanation: "Only one member can hold valid data at a time in a union."
    },
    {
      question: "When to use unions?",
      options: ["Multiple data types", "Mutually exclusive data", "Large data", "Small data"],
      correct: 1,
      explanation: "Unions are used when data is mutually exclusive (only one type at a time)."
    }
  ],

  "file-basics": [
    {
      question: "What does fopen() return on failure?",
      options: ["0", "NULL", "-1", "EOF"],
      correct: 1,
      explanation: "fopen() returns NULL if file cannot be opened."
    },
    {
      question: "Which mode opens file for reading?",
      options: ["w", "a", "r", "x"],
      correct: 2,
      explanation: "r mode opens file for reading."
    },
    {
      question: "What should you always do after file operations?",
      options: ["Close file", "Delete file", "Rename file", "Copy file"],
      correct: 0,
      explanation: "Always fclose() files to free resources and flush buffers."
    }
  ],

  "file-read-write": [
    {
      question: "Function to read formatted data from file?",
      options: ["fread()", "fgets()", "fscanf()", "freadline()"],
      correct: 2,
      explanation: "fscanf() reads formatted data from file, like scanf() for files."
    },
    {
      question: "What does fgets() read?",
      options: ["Single character", "Whole file", "Line until newline", "Formatted data"],
      correct: 2,
      explanation: "fgets() reads a line from file until newline or specified length."
    },
    {
      question: "When does fgets() return NULL?",
      options: ["Success", "Error", "End of file", "Buffer full"],
      correct: 2,
      explanation: "fgets() returns NULL when it reaches end of file or encounters an error."
    }
  ],

  "dynamic-memory": [
    {
      question: "What does malloc() return on failure?",
      options: ["0", "NULL", "-1", "Garbage value"],
      correct: 1,
      explanation: "malloc() returns NULL if memory allocation fails."
    },
    {
      question: "What is the purpose of free()?",
      options: ["Allocate memory", "Deallocate memory", "Resize memory", "Clear memory"],
      correct: 1,
      explanation: "free() deallocates dynamically allocated memory."
    },
    {
      question: "What happens if you don't free() allocated memory?",
      options: ["Error", "Memory leak", "Program crash", "Nothing"],
      correct: 1,
      explanation: "Not freeing allocated memory causes memory leaks."
    }
  ],

  "bitwise-operators": [
    {
      question: "What does 5 & 3 equal?",
      options: ["8", "1", "7", "15"],
      correct: 1,
      explanation: "5 is 101, 3 is 011, 101 & 011 = 001 = 1"
    },
    {
      question: "What does << operator do?",
      options: ["Right shift", "Left shift", "Rotate", "Swap"],
      correct: 1,
      explanation: "<< is left shift operator, multiplies by 2 for each shift."
    },
    {
      question: "What is ~ (bitwise NOT) of 5?",
      options: ["-6", "-5", "10", "4"],
      correct: 0,
      explanation: "~5 inverts all bits, giving -6 in two's complement."
    }
  ],

  // HTML QUIZZES
  "html-basics": [
    {
      question: "What does <!DOCTYPE html> declare?",
      options: ["HTML version", "Document type", "Meta information", "Page title"],
      correct: 1,
      explanation: "<!DOCTYPE html> tells browser this is HTML5 document."
    },
    {
      question: "Which tag contains page title?",
      options: ["<head>", "<title>", "<body>", "<html>"],
      correct: 1,
      explanation: "<title> tag contains the page title shown in browser tab."
    },
    {
      question: "What goes in <body> tag?",
      options: ["Meta data", "Page title", "Visible content", "Scripts"],
      correct: 2,
      explanation: "<body> contains all visible content of the webpage."
    }
  ],

  "html-elements": [
    {
      question: "Which is a void element?",
      options: ["<div>", "<p>", "<img>", "<span>"],
      correct: 2,
      explanation: "<img> is a void element that doesn't need a closing tag."
    },
    {
      question: "Default display of <div>?",
      options: ["inline", "inline-block", "block", "flex"],
      correct: 2,
      explanation: "<div> has display: block by default."
    },
    {
      question: "Purpose of semantic elements?",
      options: ["Styling", "Accessibility", "Layout", "Animation"],
      correct: 1,
      explanation: "Semantic elements improve accessibility and SEO."
    }
  ],

  "html-links-images": [
    {
      question: "Purpose of alt attribute?",
      options: ["Styling", "Animation", "Accessibility", "Layout"],
      correct: 2,
      explanation: "alt provides alternative text for screen readers and when image fails to load."
    },
    {
      question: "Open link in new tab?",
      options: ["target='new'", "target='_blank'", "target='tab'", "newtab='true'"],
      correct: 1,
      explanation: "target='_blank' opens link in new tab/window."
    },
    {
      question: "Email link syntax?",
      options: ["href='email:'", "href='mailto:'", "href='send:'", "href='contact:'"],
      correct: 1,
      explanation: "href='mailto:email@example.com' creates email link."
    }
  ],

  "html-lists": [
    {
      question: "Which tag creates numbered list?",
      options: ["<ul>", "<ol>", "<dl>", "<li>"],
      correct: 1,
      explanation: "<ol> creates ordered (numbered) list."
    },
    {
      question: "Purpose of <dl> tag?",
      options: ["Numbered list", "Bulleted list", "Definition list", "Nested list"],
      correct: 2,
      explanation: "<dl> creates definition list with <dt> and <dd>."
    },
    {
      question: "Can lists be nested?",
      options: ["Yes", "No", "Only ordered", "Only unordered"],
      correct: 0,
      explanation: "Lists can be nested inside other lists."
    }
  ],

  "html-tables": [
    {
      question: "Purpose of colspan attribute?",
      options: ["Row span", "Column span", "Table width", "Cell height"],
      correct: 1,
      explanation: "colspan makes cell span across multiple columns."
    },
    {
      question: "Which tag contains header cells?",
      options: ["<td>", "<tr>", "<th>", "<table>"],
      correct: 2,
      explanation: "<th> creates header cells (bold, centered)."
    },
    {
      question: "Table data cells use?",
      options: ["<th>", "<tr>", "<td>", "<table>"],
      correct: 2,
      explanation: "<td> creates data cells in table."
    }
  ],

  "html-forms": [
    {
      question: "Which input type validates email?",
      options: ["text", "password", "email", "url"],
      correct: 2,
      explanation: "type='email' provides built-in email validation."
    },
    {
      question: "Make input required?",
      options: ["required='true'", "mandatory='yes'", "required", "validate='required'"],
      correct: 2,
      explanation: "required attribute makes field mandatory."
    },
    {
      question: "Multi-line text input?",
      options: ["<input>", "<textarea>", "<multiline>", "<text>"],
      correct: 1,
      explanation: "<textarea> creates multi-line text input."
    }
  ],

  // CSS QUIZZES
  "css-selectors": [
    {
      question: "Which has highest specificity?",
      options: ["Element selector", "Class selector", "ID selector", "Universal selector"],
      correct: 2,
      explanation: "ID selectors (#id) have highest specificity over classes (.) and elements."
    },
    {
      question: "Select element with class 'btn'?",
      options: ["#btn", ".btn", "btn", "*btn"],
      correct: 1,
      explanation: ".btn selects elements with class='btn'."
    },
    {
      question: "Select all p elements inside div?",
      options: ["div p", "div > p", "div + p", "p div"],
      correct: 0,
      explanation: "div p is descendant selector (p inside div)."
    }
  ],

  "css-box-model": [
    {
      question: "Box model order from inside to outside?",
      options: ["Margin, Border, Padding, Content", "Content, Padding, Border, Margin", "Border, Content, Margin, Padding", "Padding, Margin, Content, Border"],
      correct: 1,
      explanation: "Content (innermost) → Padding → Border → Margin (outermost)."
    },
    {
      question: "Width property sets?",
      options: ["Total width", "Content width", "Content + padding", "Content + padding + border"],
      correct: 1,
      explanation: "width sets content width only, not including padding/border/margin."
    },
    {
      question: "Space between content and border?",
      options: ["Margin", "Padding", "Border", "Content"],
      correct: 1,
      explanation: "Padding is the space between content and border."
    }
  ],

  "css-text-font": [
    {
      question: "Best unit for font-size?",
      options: ["px", "em", "rem", "pt"],
      correct: 2,
      explanation: "rem is relative to root font-size, good for responsive design."
    },
    {
      question: "Font-weight: bold equals?",
      options: ["100", "400", "700", "900"],
      correct: 2,
      explanation: "bold = 700, normal = 400."
    },
    {
      question: "Text alignment values?",
      options: ["left, center, right", "top, middle, bottom", "start, middle, end", "first, second, third"],
      correct: 0,
      explanation: "text-align: left, center, right, justify."
    }
  ],

  "css-colors-background": [
    {
      question: "RGBA stands for?",
      options: ["Red Green Blue Alpha", "Red Green Black Alpha", "Red Gray Blue Alpha", "Red Green Blue Angle"],
      correct: 0,
      explanation: "RGBA = Red, Green, Blue, Alpha (transparency)."
    },
    {
      question: "Create gradient background?",
      options: ["background-color", "background-image", "background-gradient", "background-pattern"],
      correct: 1,
      explanation: "Gradients use background-image property."
    },
    {
      question: "Transparent color syntax?",
      options: ["rgb(255,0,0,0.5)", "rgba(255,0,0,0.5)", "Both", "Neither"],
      correct: 2,
      explanation: "Modern CSS accepts an alpha value in both rgb() and rgba(); rgba() is the older, widely supported spelling."
    }
  ],

  "css-display": [
    {
      question: "Default display of <div>?",
      options: ["inline", "inline-block", "block", "flex"],
      correct: 2,
      explanation: "<div> has display: block by default."
    },
    {
      question: "Inline elements can have?",
      options: ["Width and height", "Only width", "Only height", "Neither"],
      correct: 3,
      explanation: "Inline elements ignore width and height properties."
    },
    {
      question: "Display: none does what?",
      options: ["Hides element", "Makes transparent", "Moves element", "Changes size"],
      correct: 0,
      explanation: "display: none removes element from layout completely."
    }
  ],

  "css-positioning": [
    {
      question: "Position relative to viewport?",
      options: ["static", "relative", "absolute", "fixed"],
      correct: 3,
      explanation: "position: fixed is relative to the viewport (browser window)."
    },
    {
      question: "Position: absolute needs?",
      options: ["Nothing", "Positioned ancestor", "Fixed parent", "Viewport"],
      correct: 1,
      explanation: "Absolute positioned elements need a positioned (non-static) ancestor."
    },
    {
      question: "Z-index controls?",
      options: ["Horizontal position", "Vertical position", "Stacking order", "Size"],
      correct: 2,
      explanation: "z-index controls the stacking order of positioned elements."
    }
  ],

  "css-flexbox": [
    {
      question: "justify-content aligns items along?",
      options: ["Cross axis", "Main axis", "Z axis", "Diagonal"],
      correct: 1,
      explanation: "justify-content aligns items along the main axis."
    },
    {
      question: "align-items aligns items along?",
      options: ["Main axis", "Cross axis", "Z axis", "Center"],
      correct: 1,
      explanation: "align-items aligns items along the cross axis."
    },
    {
      question: "Flex: 1 1 200px means?",
      options: ["Grow only", "Shrink only", "Grow, shrink, base 200px", "Fixed 200px"],
      correct: 2,
      explanation: "flex is grow, shrink, basis. The item can grow, can shrink, and starts from a flex-basis of 200px (the basis is not a minimum width)."
    }
  ],

  // JAVASCRIPT QUIZZES
  "js-variables": [
    {
      question: "Which CANNOT be reassigned?",
      options: ["var", "let", "const", "None"],
      correct: 2,
      explanation: "const bindings cannot be reassigned. let and var can be (var is best avoided in modern code)."
    },
    {
      question: "Variable hoisting occurs with?",
      options: ["var", "let", "const", "All"],
      correct: 0,
      explanation: "var is hoisted and initialised to undefined. let and const are also hoisted, but stay in the temporal dead zone until their declaration runs, so using them earlier throws a ReferenceError."
    },
    {
      question: "Primitive types include?",
      options: ["object", "array", "string", "function"],
      correct: 2,
      explanation: "Primitive types: string, number, boolean, null, undefined."
    }
  ],

  "js-operators": [
    {
      question: "Difference between == and ===?",
      options: ["None", "=== checks type", "== checks type", "=== is faster"],
      correct: 1,
      explanation: "=== checks both value and type, == performs type coercion."
    },
    {
      question: "Exponentiation operator?",
      options: ["^", "**", "^^", "exp"],
      correct: 1,
      explanation: "** is exponentiation operator (ES6)."
    },
    {
      question: "Logical AND operator?",
      options: ["&", "&&", "and", "AND"],
      correct: 1,
      explanation: "&& is logical AND operator."
    }
  ],

  "js-conditionals": [
    {
      question: "What happens without break in switch?",
      options: ["Error", "Fall-through", "Default executes", "Nothing"],
      correct: 1,
      explanation: "Without break, execution continues to next case (fall-through)."
    },
    {
      question: "Truthy values include?",
      options: ["0", "\"\"", "null", "Non-empty strings and non-zero numbers"],
      correct: 3,
      explanation: "Falsy values are false, 0, \"\", null, undefined and NaN. Non-empty strings and non-zero numbers are truthy."
    },
    {
      question: "Ternary operator syntax?",
      options: ["condition ? : value", "condition ? value : value", "condition : value ? value", "value ? condition : value"],
      correct: 1,
      explanation: "condition ? valueIfTrue : valueIfFalse"
    }
  ],

  "js-loops": [
    {
      question: "Which loop executes at least once?",
      options: ["for", "while", "do-while", "for-of"],
      correct: 2,
      explanation: "do-while executes body once before checking condition."
    },
    {
      question: "Iterate array elements?",
      options: ["for-in", "for-of", "for-each", "for-while"],
      correct: 1,
      explanation: "for-of iterates over array elements (ES6)."
    },
    {
      question: "Iterate object properties?",
      options: ["for-of", "for-in", "for-each", "for-while"],
      correct: 1,
      explanation: "for-in iterates over object property names."
    }
  ],

  "js-functions": [
    {
      question: "Arrow function syntax?",
      options: ["function() {}", "() => {}", "function => {}", "=> function() {}"],
      correct: 1,
      explanation: "(parameters) => expression or (parameters) => { statements }"
    },
    {
      question: "Function declarations are?",
      options: ["Not hoisted", "Hoisted", "Block scoped", "Arrow only"],
      correct: 1,
      explanation: "Function declarations are hoisted, can be called before definition."
    },
    {
      question: "Default parameter syntax?",
      options: ["function f(a = 1)", "function f(a: 1)", "function f(a == 1)", "function f(a ? 1)"],
      correct: 0,
      explanation: "function f(param = defaultValue) sets default parameter value."
    }
  ],

  "js-dom": [
    {
      question: "Select all buttons with class 'btn'?",
      options: ["getElementById('btn')", "querySelector('.btn')", "querySelectorAll('.btn')", "getElementsByClassName('btn')"],
      correct: 2,
      explanation: "querySelectorAll('.btn') returns all elements with class 'btn'."
    },
    {
      question: "Change element text content?",
      options: ["innerHTML", "textContent", "Both", "Neither"],
      correct: 1,
      explanation: "textContent changes text safely, innerHTML can execute scripts."
    },
    {
      question: "Create new element?",
      options: ["createElement", "new Element", "makeElement", "buildElement"],
      correct: 0,
      explanation: "document.createElement('tagName') creates new element."
    }
  ],

  "js-events": [
    {
      question: "Prevent default form submission?",
      options: ["stopPropagation()", "preventDefault()", "stopImmediatePropagation()", "cancelBubble()"],
      correct: 1,
      explanation: "event.preventDefault() stops the browser's default action."
    },
    {
      question: "Add event listener syntax?",
      options: ["element.event = function", "element.addEventListener(type, function)", "Both", "Neither"],
      correct: 1,
      explanation: "addEventListener(type, function) is the modern way to add events."
    },
    {
      question: "Event bubbling direction?",
      options: ["Parent to child", "Child to parent", "Random", "No direction"],
      correct: 1,
      explanation: "Event bubbling propagates from target element up to parent elements."
    }
  ],

  // PROGRAM PRACTICE QUIZZES (v1.3: three questions each; the first is the lesson original)
  "data-types": [
    {
      question: "How many bytes does int typically occupy?",
      options: ["1", "2", "4", "8"],
      correct: 2,
      explanation: "int is typically 4 bytes (32 bits) on modern systems."
    },
    {
      question: "What does sizeof(char) evaluate to?",
      options: ["1", "2", "4", "It depends on the platform"],
      correct: 0,
      explanation: "sizeof(char) is always 1 by definition. The sizes of the other types, such as int and double, can vary by platform."
    },
    {
      question: "Which of these is a derived type rather than a primitive type?",
      options: ["int", "An array", "float", "void"],
      correct: 1,
      explanation: "Arrays, pointers and structures are derived types built from the primitive types int, float, char, double and void."
    }
  ],

  "nested-loops": [
    {
      question: "Time complexity of two nested for loops?",
      options: ["O(n)", "O(n²)", "O(log n)", "O(2^n)"],
      correct: 1,
      explanation: "Two nested loops give O(n²) time complexity."
    },
    {
      question: "What does the second row of the lesson program print?",
      options: ["1 2 3", "2 3 4", "2 4 6", "3 6 9"],
      correct: 2,
      explanation: "In the second row i is 2, so the inner loop prints 2 * 1, 2 * 2 and 2 * 3, which is 2 4 6."
    },
    {
      question: "An outer loop runs 4 times and the inner loop runs 5 times for each outer pass. How many times does the inner body execute in total?",
      options: ["9", "20", "5", "4"],
      correct: 1,
      explanation: "The inner body runs once per inner pass for every outer pass, so 4 * 5 = 20 times."
    }
  ],

  "pointer-functions": [
    {
      question: "Function pointer syntax?",
      options: ["int *ptr()", "int (*ptr)()", "int ptr()", "*int ptr()"],
      correct: 1,
      explanation: "int (*ptr)() declares pointer to function returning int."
    },
    {
      question: "What does the lesson program print?",
      options: ["5 + 3 = 8 then 5 - 3 = 2", "5 + 3 = 2 then 5 - 3 = 8", "5 + 3 = 8 then 5 - 3 = 8", "Nothing, it does not compile"],
      correct: 0,
      explanation: "operation first points to add, so operation(5, 3) returns 8. After operation = subtract it returns 2."
    },
    {
      question: "What does the line operation = add; do?",
      options: ["Calls add and stores the result in operation", "Copies the body of add into operation", "Stores the address of add in operation without calling it", "Declares a new function named add"],
      correct: 2,
      explanation: "A function name without parentheses is the function address. The call only happens when you write operation(5, 3)."
    }
  ],

  "file-functions": [
    {
      question: "fgetc() returns what type?",
      options: ["char", "int", "void", "string"],
      correct: 1,
      explanation: "fgetc() returns int to accommodate EOF (-1) value."
    },
    {
      question: "Which pair of functions is used for binary file I/O?",
      options: ["fgetc() and fputc()", "fgets() and fputs()", "fread() and fwrite()", "fscanf() and fprintf()"],
      correct: 2,
      explanation: "fread() and fwrite() move raw bytes, so they are used for binary data. The other pairs work on characters, strings or formatted text."
    },
    {
      question: "What does the lesson program print?",
      options: ["File contents: Hi", "File contents: !iH", "File contents: H", "File contents: Hi!"],
      correct: 3,
      explanation: "fputc() writes H, i and ! to chars.txt. fgetc() then reads them back in the same order until EOF."
    }
  ],

  "fibonacci-iterative": [
    {
      question: "First two Fibonacci numbers?",
      options: ["0, 0", "1, 1", "0, 1", "1, 2"],
      correct: 2,
      explanation: "Fibonacci sequence starts with 0, 1"
    },
    {
      question: "If the user enters 7, what does the program print?",
      options: ["1 1 2 3 5 8 13", "0 1 1 2 3 5 8", "0 1 2 3 5 8 13", "0 1 1 2 3 5"],
      correct: 1,
      explanation: "The first term is 0 and the second is 1, and each later term is the sum of the previous two. Seven terms give 0 1 1 2 3 5 8."
    },
    {
      question: "What is the time complexity of the iterative version for n terms?",
      options: ["O(2^n)", "O(log n)", "O(n)", "O(n²)"],
      correct: 2,
      explanation: "The loop runs n times and does a constant amount of work each time, so the cost is O(n)."
    }
  ],

  "fibonacci-recursive": [
    {
      question: "Base cases for Fibonacci recursion?",
      options: ["fib(1)=1, fib(2)=1", "fib(0)=0, fib(1)=1", "fib(1)=1, fib(1)=2", "fib(0)=1, fib(1)=1"],
      correct: 1,
      explanation: "fib(0)=0, fib(1)=1 are the standard base cases"
    },
    {
      question: "What does fibonacci(5) return?",
      options: ["3", "5", "8", "13"],
      correct: 1,
      explanation: "The sequence is 0, 1, 1, 2, 3, 5, so fibonacci(5) is 5."
    },
    {
      question: "Why is the recursive version slow for large n?",
      options: ["It reads the input twice", "It recomputes the same values many times, so the time grows exponentially", "It always prints the whole series", "It uses a loop inside every call"],
      correct: 1,
      explanation: "fibonacci(n-1) and fibonacci(n-2) repeat a lot of work, so the number of calls grows roughly as O(2^n)."
    }
  ],

  "factorial-iterative": [
    {
      question: "What is 5!?",
      options: ["120", "60", "24", "720"],
      correct: 0,
      explanation: "5! = 5 × 4 × 3 × 2 × 1 = 120"
    },
    {
      question: "Why does factorial start at 1 and not 0?",
      options: ["A starting value of 0 would make every product 0", "C does not allow a variable to start at 0", "Because 0! is 0", "The loop would run one time too few"],
      correct: 0,
      explanation: "The loop multiplies factorial by i on each pass. Starting at 0 would leave the result at 0 for every n."
    },
    {
      question: "Why is factorial declared as long long rather than int?",
      options: ["scanf requires it", "Factorials grow very quickly and overflow int for small n", "int cannot hold positive numbers", "It makes the loop faster"],
      correct: 1,
      explanation: "13! is 6227020800, which does not fit in a 32-bit int, but it does fit in a long long."
    }
  ],

  "factorial-recursive": [
    {
      question: "Base case for factorial recursion?",
      options: ["factorial(1) = 1", "factorial(0) = 1", "factorial(1) = 0", "factorial(0) = 0"],
      correct: 1,
      explanation: "0! = 1 is the base case for factorial"
    },
    {
      question: "What does factorial(4) return?",
      options: ["10", "16", "24", "120"],
      correct: 2,
      explanation: "factorial(4) = 4 * 3 * 2 * 1 = 24."
    },
    {
      question: "What happens if the base case is removed?",
      options: ["The function returns 0", "The function returns 1", "The compiler reports an error", "The calls never stop and the stack eventually overflows"],
      correct: 3,
      explanation: "Without the base case each call makes another call, forever. The stack fills up and the program crashes."
    }
  ],

  "prime-check": [
    {
      question: "Is 1 a prime number?",
      options: ["Yes", "No", "Sometimes", "Depends"],
      correct: 1,
      explanation: "1 is not prime because it has only one positive divisor (itself)"
    },
    {
      question: "Why does the loop only need to run while i * i <= n?",
      options: ["Every composite number has a factor no larger than its square root", "Squares are always composite", "It avoids using the % operator", "Numbers above the square root are always prime"],
      correct: 0,
      explanation: "If n has a factor larger than its square root, it also has a matching factor smaller than the square root, which was already tested."
    },
    {
      question: "What does the program print for an input of 49?",
      options: ["49 is prime", "49 is not prime", "Nothing, the loop never runs", "The program crashes"],
      correct: 1,
      explanation: "For i = 5 the loop checks 49 % 5 and 49 % 7. Since 49 % 7 is 0, isPrime returns 0."
    }
  ],

  "palindrome-number": [
    {
      question: "What is reverse of 123?",
      options: ["321", "132", "213", "231"],
      correct: 0,
      explanation: "123 reversed is 321"
    },
    {
      question: "What does the program print for an input of 120?",
      options: ["120 is palindrome", "021 is palindrome", "120 is not palindrome", "The program crashes"],
      correct: 2,
      explanation: "The digits of 120 reverse to 021, which is the number 21. Since 21 is not 120, the number is not a palindrome."
    },
    {
      question: "Why is n copied into original before the loop?",
      options: ["scanf cannot read into reverse", "The loop changes n until it becomes 0, so the original value is needed for the comparison", "To make the loop run faster", "Because n is a constant"],
      correct: 1,
      explanation: "The loop does n /= 10 until n is 0. The copy keeps the input so it can be compared with reverse afterwards."
    }
  ],

  "palindrome-string": [
    {
      question: "Is 'radar' a palindrome?",
      options: ["Yes", "No", "Sometimes", "Depends on case"],
      correct: 0,
      explanation: "'radar' reads the same forwards and backwards"
    },
    {
      question: "Why does the loop only run while i < length / 2?",
      options: ["The second half of the string is never read", "Each pass compares a pair, so half the length covers all pairs", "It stops the loop at the first match", "strlen counts only half the characters"],
      correct: 1,
      explanation: "Each pass compares str[i] with its mirror str[length - 1 - i]. After length / 2 passes every pair has been checked."
    },
    {
      question: "What does the lesson program print for the input Level?",
      options: ["Level is palindrome", "Level is not palindrome", "level is palindrome", "The program crashes"],
      correct: 1,
      explanation: "The comparison is case sensitive, so the first L and the last l do not match."
    }
  ],

  "armstrong-number": [
    {
      question: "Is 153 an Armstrong number?",
      options: ["Yes", "No", "Maybe", "Depends"],
      correct: 0,
      explanation: "153 = 1³ + 5³ + 3³ = 1 + 125 + 27 = 153"
    },
    {
      question: "Which of these numbers is an Armstrong number?",
      options: ["123", "124", "150", "370"],
      correct: 3,
      explanation: "370 = 3³ + 7³ + 0³ = 27 + 343 + 0 = 370. The other three do not equal the sum of the cubes of their digits."
    },
    {
      question: "Why does the program count the digits first?",
      options: ["The exponent used for each digit is the number of digits", "It needs the count to size an array", "The count is the final answer", "The loop would not stop without it"],
      correct: 0,
      explanation: "Each digit is raised to the power of the number of digits, so the count must be known before the sum is built."
    }
  ],

  "sum-of-digits": [
    {
      question: "Sum of digits of 123?",
      options: ["6", "5", "4", "3"],
      correct: 0,
      explanation: "1 + 2 + 3 = 6"
    },
    {
      question: "What does the program print for an input of 9045?",
      options: ["Sum of digits: 18", "Sum of digits: 9045", "Sum of digits: 14", "Sum of digits: 4590"],
      correct: 0,
      explanation: "9 + 0 + 4 + 5 = 18."
    },
    {
      question: "What is the value of n after n /= 10 when n is 482?",
      options: ["2", "48", "4", "48.2"],
      correct: 1,
      explanation: "Integer division drops the last digit, so 482 / 10 is 48."
    }
  ],

  "reverse-number": [
    {
      question: "Reverse of 123?",
      options: ["321", "132", "213", "231"],
      correct: 0,
      explanation: "123 reversed is 321"
    },
    {
      question: "What does the program print for an input of 1200?",
      options: ["Reversed number: 0021", "Reversed number: 21", "Reversed number: 12", "Reversed number: 1200"],
      correct: 1,
      explanation: "The loop builds 0, 0, 2 and then 21. An int cannot keep leading zeros, so the result is 21."
    },
    {
      question: "With n = 123, what are reverse and n after the first pass of the loop?",
      options: ["reverse = 3 and n = 12", "reverse = 1 and n = 23", "reverse = 3 and n = 123", "reverse = 12 and n = 3"],
      correct: 0,
      explanation: "remainder is 123 % 10 = 3, reverse becomes 0 * 10 + 3 = 3, and n becomes 12."
    }
  ],

  "matrix-addition": [
    {
      question: "Can you add 2x3 and 3x2 matrices?",
      options: ["Yes", "No", "Sometimes", "Depends"],
      correct: 1,
      explanation: "Matrix addition requires same dimensions (rows × columns)"
    },
    {
      question: "Which statement computes the element at row i and column j of the sum matrix?",
      options: ["sum[i][j] = matrix1[i][j] * matrix2[i][j];", "sum[i][j] = matrix1[i][j] + matrix2[j][i];", "sum[i][j] = matrix1[i][j] + matrix2[i][j];", "sum[i] = matrix1[i] + matrix2[i];"],
      correct: 2,
      explanation: "Addition works element by element, so each result uses the same row and column in both inputs."
    },
    {
      question: "What does the program print when [[1, 2], [3, 4]] and [[5, 6], [7, 8]] are added?",
      options: ["6 8 then 10 12", "5 12 then 21 32", "6 8 then 12 10", "4 4 then 4 4"],
      correct: 0,
      explanation: "1 + 5 = 6, 2 + 6 = 8, 3 + 7 = 10 and 4 + 8 = 12."
    }
  ],

  "matrix-multiplication": [
    {
      question: "For 2x3 and 3x4 matrices, result dimensions?",
      options: ["2x3", "3x4", "2x4", "4x2"],
      correct: 2,
      explanation: "Matrix multiplication: (2x3) * (3x4) = (2x4)"
    },
    {
      question: "What does the program print when both matrices are 2x3?",
      options: ["It prints a 2x3 result", "It prints a 3x3 result", "Matrix multiplication not possible", "It prints a 2x2 result"],
      correct: 2,
      explanation: "The first matrix has 3 columns and the second has 2 rows. Since c1 is not equal to r2, the program prints the message and returns 1."
    },
    {
      question: "What does the program print as the product of [[1, 2], [3, 4]] and [[5, 6], [7, 8]]?",
      options: ["5 12 then 21 32", "19 22 then 43 50", "6 8 then 10 12", "23 34 then 31 46"],
      correct: 1,
      explanation: "Row 1 is 1*5 + 2*7 = 19 and 1*6 + 2*8 = 22. Row 2 is 3*5 + 4*7 = 43 and 3*6 + 4*8 = 50."
    }
  ],

  "linear-search": [
    {
      question: "Time complexity of linear search?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      correct: 2,
      explanation: "Linear search checks each element once, so O(n)"
    },
    {
      question: "What does linearSearch return when the key is not in the array?",
      options: ["0", "-1", "n", "The index of the last element"],
      correct: 1,
      explanation: "The function only returns inside the loop on a match. After the loop it returns -1 to show the key was not found."
    },
    {
      question: "What does the lesson program print for the array {10, 20, 30, 40, 50} and key 30?",
      options: ["Element found at index 3", "Element found at index 2", "Element found at index 30", "Element not found"],
      correct: 1,
      explanation: "Indexes start at 0, so 30 is at index 2."
    }
  ],

  "binary-search": [
    {
      question: "Binary search requires array to be?",
      options: ["Sorted", "Reverse sorted", "Random", "Empty"],
      correct: 0,
      explanation: "Binary search requires the array to be sorted"
    },
    {
      question: "Which mid values are examined when searching for 40 in {10, 20, 30, 40, 50}?",
      options: ["2 then 3", "3 only", "1 then 3", "2 then 4"],
      correct: 0,
      explanation: "The first mid is 2 and arr[2] is 30, which is less than 40, so left becomes 3. The next mid is 3 and arr[3] is 40."
    },
    {
      question: "Why is mid written as left + (right - left) / 2 and not (left + right) / 2?",
      options: ["It is faster to compute", "It avoids overflow of left + right for very large indexes", "It rounds mid up", "It lets the array be unsorted"],
      correct: 1,
      explanation: "Adding left and right can exceed the largest int for huge arrays. left + (right - left) / 2 gives the same middle without that risk."
    }
  ],

  "bubble-sort": [
    {
      question: "Time complexity of bubble sort?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(2^n)"],
      correct: 2,
      explanation: "Bubble sort uses nested loops, giving O(n²) complexity"
    },
    {
      question: "What does the array {64, 34, 25, 12, 22} look like after the first pass?",
      options: ["12 22 25 34 64", "34 25 12 22 64", "34 64 25 12 22", "64 34 25 12 22"],
      correct: 1,
      explanation: "The first pass carries 64 along to the end by repeated swaps, leaving 34 25 12 22 64."
    },
    {
      question: "Why does the inner loop stop at j < n - i - 1?",
      options: ["The array has n - i elements", "The last i elements are already in their final place", "arr[j + 1] would be read twice otherwise", "The first i elements are already sorted"],
      correct: 1,
      explanation: "Each pass moves the next largest element to the end, so after i passes the last i elements need no more comparisons."
    }
  ],

  "selection-sort": [
    {
      question: "How many swaps in worst case for selection sort?",
      options: ["n", "n-1", "n²", "1"],
      correct: 1,
      explanation: "Selection sort performs at most n-1 swaps (one per pass)"
    },
    {
      question: "What does {64, 25, 12, 22, 11} look like after the first pass?",
      options: ["11 12 22 25 64", "11 25 12 22 64", "25 12 22 11 64", "12 25 64 22 11"],
      correct: 1,
      explanation: "The smallest value, 11, is at index 4. It is swapped with the element at index 0, which gives 11 25 12 22 64."
    },
    {
      question: "What does minIndex hold during the inner loop?",
      options: ["The smallest value found so far", "The index of the smallest value found so far in the unsorted part", "The index of the last element", "The number of swaps made"],
      correct: 1,
      explanation: "minIndex starts at i and is updated to j whenever arr[j] is smaller than arr[minIndex]."
    }
  ],

  "string-reverse": [
    {
      question: "Reverse of 'hello'?",
      options: ["hello", "olleh", "lleho", "ohell"],
      correct: 1,
      explanation: "h->o, e->l, l->l, l->e, o->h = 'olleh'"
    },
    {
      question: "How many swaps does reverseString perform on \"hello\"?",
      options: ["5", "3", "2", "1"],
      correct: 2,
      explanation: "It swaps positions 0 and 4, then 1 and 3. After that i and j are both 2, so the loop stops. That is 2 swaps."
    },
    {
      question: "What is the starting value of j in reverseString?",
      options: ["length", "length - 1", "length / 2", "0"],
      correct: 1,
      explanation: "Indexes start at 0, so the last character is at length - 1. Index length holds the null character."
    }
  ],

  "vowel-count": [
    {
      question: "Vowels in 'education'?",
      options: ["4", "5", "6", "7"],
      correct: 1,
      explanation: "e,u,a,i,o = 5 vowels"
    },
    {
      question: "What does the program print for the input Apple?",
      options: ["Number of vowels: 1", "Number of vowels: 2", "Number of vowels: 3", "Number of vowels: 5"],
      correct: 1,
      explanation: "The vowels are A and e. The uppercase A is counted because of tolower."
    },
    {
      question: "Why does isVowel call tolower(ch)?",
      options: ["So that uppercase and lowercase vowels are both counted", "To convert the string to an int", "To remove consonants", "To find the end of the string"],
      correct: 0,
      explanation: "After tolower the function only has to compare with a, e, i, o and u, and it works for both cases."
    }
  ],

  "gcd-recursion": [
    {
      question: "GCD of 48 and 18?",
      options: ["6", "12", "24", "48"],
      correct: 0,
      explanation: "48÷18=2 remainder 12, 18÷12=1 remainder 6, 12÷6=2 remainder 0, GCD=6"
    },
    {
      question: "What does gcd(100, 75) return?",
      options: ["5", "15", "25", "75"],
      correct: 2,
      explanation: "gcd(100, 75) calls gcd(75, 25), then gcd(25, 0), which returns 25."
    },
    {
      question: "What does gcd(7, 0) return?",
      options: ["0", "1", "7", "It never stops"],
      correct: 2,
      explanation: "b is 0, so the base case returns a, which is 7."
    }
  ],

  "power-function": [
    {
      question: "2^3 using recursion calls?",
      options: ["3 calls", "4 calls", "2 calls", "1 call"],
      correct: 1,
      explanation: "power(2,3) -> 2*power(2,2) -> 2*2*power(2,1) -> 2*2*2*power(2,0) -> 2*2*2*1 = 4 calls"
    },
    {
      question: "What does power(3, 0) return?",
      options: ["0", "1", "3", "It never stops"],
      correct: 1,
      explanation: "The base case is y == 0, which returns 1."
    },
    {
      question: "What does the program print for the input 2 10?",
      options: ["2^10 = 20", "2^10 = 100", "2^10 = 512", "2^10 = 1024"],
      correct: 3,
      explanation: "The function multiplies 2 by itself 10 times, which gives 1024."
    }
  ],

  "pointer-swap": [
    {
      question: "Why use pointers for swap?",
      options: ["Faster", "Memory efficient", "Modify original variables", "To make copies of the values"],
      correct: 2,
      explanation: "Pointers allow function to modify original variables passed by address"
    },
    {
      question: "What does the lesson program print after the swap call?",
      options: ["After swap: x=10, y=20", "After swap: x=20, y=10", "After swap: x=20, y=20", "After swap: x=10, y=10"],
      correct: 1,
      explanation: "swap(&x, &y) exchanges the values at the two addresses, so x becomes 20 and y becomes 10."
    },
    {
      question: "If swap took int a and int b by value, what would main see afterwards?",
      options: ["The values swapped", "The original values unchanged", "Both variables set to 0", "A compile error"],
      correct: 1,
      explanation: "The function would swap copies of x and y. The originals in main would stay 10 and 20."
    }
  ],

  "array-sum-pointer": [
    {
      question: "*(arr + 2) is same as?",
      options: ["arr[2]", "arr + 2", "&arr[2]", "arr[2] + 2"],
      correct: 0,
      explanation: "*(arr + 2) dereferences arr + 2 positions, equivalent to arr[2]"
    },
    {
      question: "What does the lesson program print for the sum?",
      options: ["Sum of array elements: 10", "Sum of array elements: 15", "Sum of array elements: 5", "Sum of array elements: 12345"],
      correct: 1,
      explanation: "1 + 2 + 3 + 4 + 5 = 15."
    },
    {
      question: "For int arr[] = {1, 2, 3, 4, 5}, what is the value of *(arr + 3)?",
      options: ["3", "4", "5", "The address of arr[3]"],
      correct: 1,
      explanation: "arr + 3 points to arr[3], and the * operator reads the value, which is 4."
    }
  ],

  "student-struct": [
    {
      question: "Access roll_no of first student?",
      options: ["students.roll_no[0]", "students[0].roll_no", "roll_no.students[0]", "students[roll_no][0]"],
      correct: 1,
      explanation: "students[0].roll_no accesses roll_no member of first student"
    },
    {
      question: "Which operator accesses a member of a structure variable such as students[0]?",
      options: ["The dot operator", "The & operator", "The :: operator", "The # operator"],
      correct: 0,
      explanation: "A member of a structure variable is accessed with a dot, as in students[0].marks."
    },
    {
      question: "In the lesson code, which grade does a student with 65 marks get?",
      options: ["C", "D", "F", "B"],
      correct: 2,
      explanation: "The code has no D grade. Anything below 70 falls through to the final else, so the grade is F."
    }
  ],

  "file-read-write-program": [
    {
      question: "Function to write formatted data to file?",
      options: ["fwrite()", "fprintf()", "fputs()", "fputc()"],
      correct: 1,
      explanation: "fprintf() writes formatted data to file, like printf() for files"
    },
    {
      question: "What does the program print after reading the record back from the file?",
      options: ["Name: John, Roll: 101, Marks: 85.50", "Name: John, Roll: 101, Marks: 85", "Name: John Roll: 101 Marks: 85.5", "Data from file: only"],
      correct: 0,
      explanation: "fprintf wrote \"John 101 85.50\" and fscanf read it back into the same members. The %.2f format prints 85.50."
    },
    {
      question: "Why does the program check whether file == NULL after fopen()?",
      options: ["fopen returns NULL when it cannot open the file", "fopen returns NULL when the file is closed", "NULL means the file is empty", "The check closes the file"],
      correct: 0,
      explanation: "fopen returns NULL on failure, for example when the path does not exist. Using that NULL pointer would crash the program."
    }
  ],

  "star-pattern": [
    {
      question: "For right triangle with 3 rows, row 2 has?",
      options: ["1 star", "2 stars", "3 stars", "6 stars"],
      correct: 1,
      explanation: "Row i has i stars, so row 2 has 2 stars"
    },
    {
      question: "How many stars does the right triangle with 5 rows print in total?",
      options: ["10", "15", "20", "25"],
      correct: 1,
      explanation: "Row i has i stars, so the total is 1 + 2 + 3 + 4 + 5 = 15."
    },
    {
      question: "How many stars are in the second row of the inverted right triangle with 5 rows?",
      options: ["2", "3", "4", "5"],
      correct: 2,
      explanation: "The inverted triangle starts with 5 stars, so the second row has 4."
    }
  ]
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = QUIZ_DB;
}