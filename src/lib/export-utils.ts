export const exportToJS = (regex: string, flags: string = "gi") => {
  return `const regex = /${regex}/${flags};\nconst str = "test string";\nconst match = str.match(regex);`;
};

export const exportToPython = (regex: string, flags: string = "gi") => {
  const pyFlags = flags.includes('i') ? ', re.IGNORECASE' : '';
  return `import re\n\npattern = r"${regex.replace(/"/g, '\\"')}"\nstring = "test string"\nmatch = re.search(pattern, string${pyFlags})`;
};

export const exportToGo = (regex: string) => {
  return `package main\n\nimport (\n\t"fmt"\n\t"regexp"\n)\n\nfunc main() {\n\tre := regexp.MustCompile(\`${regex.replace(/`/g, "'")}\`)\n\tfmt.Println(re.MatchString("test string"))\n}`;
};

export const exportToPHP = (regex: string, flags: string = "gi") => {
  return `<?php\n$pattern = "/${regex.replace(/\//g, '\\/')}/${flags}";\n$str = "test string";\nif (preg_match($pattern, $str, $matches)) {\n    print_r($matches);\n}`;
};
