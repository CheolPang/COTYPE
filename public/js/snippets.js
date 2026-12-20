export const MAX_CHARS = 5000;

// ═══════════════════════════════════════════════════
// SNIPPET DATA
// ═══════════════════════════════════════════════════
export const SNIPPETS = {
html:[
{name:"포트폴리오 사이트",file:"portfolio.html",code:`<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>My Portfolio</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', sans-serif;
      background: #0f0f13;
      color: #e2e8f0;
    }
    header {
      background: #1a1a2e;
      padding: 14px 48px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo { font-size: 1.2rem; font-weight: 700; color: #818cf8; }
    nav a {
      color: #94a3b8;
      text-decoration: none;
      margin-left: 22px;
      transition: color .2s;
    }
    nav a:hover { color: #e2e8f0; }
    .hero {
      text-align: center;
      padding: 90px 24px;
      background: linear-gradient(135deg, #1a1a2e, #16213e);
    }
    .hero h1 { font-size: 3rem; font-weight: 800; margin-bottom: 14px; }
    .hero h1 em { color: #818cf8; font-style: normal; }
    .hero p { color: #94a3b8; font-size: 1.05rem; margin-bottom: 28px; }
    .btn {
      display: inline-block;
      padding: 11px 30px;
      background: #818cf8;
      color: #fff;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
    }
    .section { padding: 60px 48px; }
    .section h2 { font-size: 1.8rem; margin-bottom: 32px; text-align: center; }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
    }
    .card {
      background: #1a1a2e;
      border: 1px solid #2d2d44;
      border-radius: 10px;
      padding: 24px;
    }
    .card h3 { color: #818cf8; margin-bottom: 8px; }
    .card p { color: #64748b; font-size: .9rem; }
    footer {
      padding: 22px;
      text-align: center;
      color: #374151;
      font-size: .82rem;
      border-top: 1px solid #1e2030;
    }
  </style>
</head>
<body>
  <header>
    <div class="logo">devPortfolio</div>
    <nav>
      <a href="#about">소개</a>
      <a href="#projects">프로젝트</a>
      <a href="#contact">연락처</a>
    </nav>
  </header>
  <section class="hero" id="about">
    <h1>안녕하세요,<br><em>웹 개발자</em>입니다</h1>
    <p>HTML · CSS · JavaScript로 웹을 만듭니다</p>
    <a href="#projects" class="btn">프로젝트 보기</a>
  </section>
  <section class="section" id="projects">
    <h2>프로젝트</h2>
    <div class="cards">
      <div class="card">
        <h3>쇼핑몰 웹사이트</h3>
        <p>React와 Node.js로 만든 풀스택 쇼핑몰입니다.</p>
      </div>
      <div class="card">
        <h3>날씨 대시보드</h3>
        <p>OpenAPI를 활용한 실시간 날씨 앱입니다.</p>
      </div>
      <div class="card">
        <h3>포트폴리오 사이트</h3>
        <p>HTML/CSS만으로 제작한 포트폴리오입니다.</p>
      </div>
    </div>
  </section>
  <footer>
    <p>&copy; 2025 devPortfolio. All Rights Reserved.</p>
  </footer>
</body>
</html>`},
{name:"폼(Form)",file:"form.html",code:`<form action="/submit" method="post">
  <label for="name">이름:</label>
  <input type="text" id="name" name="name"
         placeholder="홍길동" required>

  <label for="email">이메일:</label>
  <input type="email" id="email" name="email"
         placeholder="user@example.com">

  <label for="msg">메시지:</label>
  <textarea id="msg" name="msg" rows="4"></textarea>

  <button type="submit">제출</button>
  <button type="reset">초기화</button>
</form>`},
{name:"시맨틱 레이아웃",file:"semantic.html",code:`<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width">
  <title>시맨틱 HTML</title>
</head>
<body>
  <header>
    <nav>
      <a href="/">홈</a>
      <a href="/about">소개</a>
    </nav>
  </header>
  <main>
    <article>
      <h1>글 제목</h1>
      <p>본문 내용입니다.</p>
      <aside>관련 링크</aside>
    </article>
  </main>
  <footer>
    <p>Copyright &copy; 2025</p>
  </footer>
</body>
</html>`},
],
css:[
{name:"기본 리셋",file:"reset.css",code:`* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Noto Sans KR', sans-serif;
  background-color: #f5f5f5;
  color: #333333;
  line-height: 1.6;
}

a {
  text-decoration: none;
  color: inherit;
}

img {
  max-width: 100%;
  display: block;
}`},
{name:"Flexbox 레이아웃",file:"flex.css",code:`.container {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px;
}

.card {
  flex: 1 1 280px;
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}`},
{name:"애니메이션 & 변수",file:"theme.css",code:`:root {
  --primary: #4f46e5;
  --radius: 8px;
  --shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.btn {
  padding: 12px 28px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: var(--radius);
  cursor: pointer;
  transition: transform 0.2s ease,
              box-shadow 0.2s ease;
}

.btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(79, 70, 229, 0.4);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}`},
],
js:[
{name:"변수와 함수",file:"basics.js",code:`// 변수 선언
const name = "홍길동";
let age = 20;

// 화살표 함수
const greet = (person) => {
  return "안녕하세요, " + person + "!";
};

// 템플릿 리터럴
const info = \`이름: \${name}, 나이: \${age}\`;

console.log(greet(name));
console.log(info);`},
{name:"배열 메서드",file:"array.js",code:`const students = [
  { name: "철수", score: 85 },
  { name: "영희", score: 92 },
  { name: "민준", score: 78 },
];

const passed = students.filter(s => s.score >= 80);
const names  = passed.map(s => s.name);
const avg    = students.reduce((sum, s) => sum + s.score, 0)
               / students.length;

console.log("합격:", names);
console.log("평균:", avg.toFixed(1));`},
{name:"클래스",file:"class.js",code:`class Animal {
  constructor(name, sound) {
    this.name  = name;
    this.sound = sound;
  }
  speak() {
    return \`\${this.name}: \${this.sound}!\`;
  }
}

class Dog extends Animal {
  constructor(name) {
    super(name, "멍멍");
    this.tricks = [];
  }
  learn(trick) {
    this.tricks.push(trick);
    console.log(\`\${this.name}이 \${trick}을 배웠어요!\`);
  }
}

const dog = new Dog("바둑이");
dog.learn("앉아");
console.log(dog.speak());`},
{name:"async/fetch",file:"async.js",code:`async function getUser(id) {
  try {
    const res = await fetch(
      \`https://jsonplaceholder.typicode.com/users/\${id}\`
    );
    if (!res.ok) throw new Error("HTTP " + res.status);
    const user = await res.json();
    console.log("이름:", user.name);
    return user;
  } catch (err) {
    console.error("에러:", err.message);
  }
}

getUser(1);`},
],
python:[
{name:"기본 문법",file:"basics.py",code:`# 변수와 출력
name = "홍길동"
age  = 20

print(f"이름: {name}, 나이: {age}")

if age >= 18:
    print("성인입니다.")
else:
    print("미성년자입니다.")

fruits = ["사과", "바나나", "딸기"]
for i, fruit in enumerate(fruits):
    print(f"{i+1}. {fruit}")`},
{name:"클래스",file:"class.py",code:`class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner   = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        print(f"{amount}원 입금. 잔액: {self.balance}원")

    def withdraw(self, amount):
        if amount > self.balance:
            print("잔액 부족")
        else:
            self.balance -= amount
            print(f"{amount}원 출금.")

account = BankAccount("홍길동", 10000)
account.deposit(5000)
account.withdraw(3000)`},
{name:"리스트 컴프리헨션",file:"listcomp.py",code:`squares = [x**2 for x in range(1, 11)]
print(squares)

evens = [x for x in range(20) if x % 2 == 0]
print(evens)

words   = ["apple", "banana", "cherry"]
lengths = {w: len(w) for w in words}
print(lengths)`},
],
c:[
{name:"Hello World",file:"hello.c",code:`#include <stdio.h>

int main() {
    int   num = 42;
    float pi  = 3.14159f;

    printf("Hello, World!\\n");
    printf("num = %d\\n",   num);
    printf("pi  = %.5f\\n", pi);
    return 0;
}`},
{name:"함수와 재귀",file:"func.c",code:`#include <stdio.h>

int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    for (int i = 1; i <= 7; i++) {
        printf("%d! = %d\\n", i, factorial(i));
    }
    return 0;
}`},
{name:"구조체",file:"struct.c",code:`#include <stdio.h>
#include <string.h>

typedef struct {
    char  name[50];
    int   age;
    float gpa;
} Student;

void print_student(Student s) {
    printf("이름: %s\\n",    s.name);
    printf("나이: %d\\n",    s.age);
    printf("학점: %.2f\\n",  s.gpa);
}

int main() {
    Student s1;
    strcpy(s1.name, "홍길동");
    s1.age = 21;
    s1.gpa = 3.85;
    print_student(s1);
    return 0;
}`},
],
cpp:[
{name:"Hello World",file:"hello.cpp",code:`#include <iostream>
#include <string>
using namespace std;

int main() {
    string name = "홍길동";
    int    age  = 20;

    cout << "이름: " << name << endl;
    cout << "나이: " << age  << endl;
    return 0;
}`},
{name:"클래스와 상속",file:"animal.cpp",code:`#include <iostream>
#include <string>
using namespace std;

class Animal {
protected:
    string name;
    string sound;
public:
    Animal(string n, string s) : name(n), sound(s) {}
    virtual void speak() {
        cout << name << ": " << sound << "!" << endl;
    }
};

class Dog : public Animal {
public:
    Dog(string n) : Animal(n, "멍멍") {}
    void fetch() {
        cout << name << "이 공을 가져옵니다!" << endl;
    }
};

int main() {
    Dog dog("바둑이");
    dog.speak();
    dog.fetch();
    return 0;
}`},
{name:"STL 벡터",file:"vector.cpp",code:`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> nums = {5, 3, 1, 4, 2};
    sort(nums.begin(), nums.end());

    for (int n : nums) {
        cout << n << " ";
    }
    cout << endl;
    cout << "크기: " << nums.size() << endl;
    return 0;
}`},
],
csharp:[
{name:"Hello World",file:"hello.cs",code:`using System;

class Program {
    static void Main(string[] args) {
        string name = "홍길동";
        int    age  = 20;

        Console.WriteLine($"이름: {name}");
        Console.WriteLine($"나이: {age}");
        Console.WriteLine("Hello, World!");
    }
}`},
{name:"클래스와 프로퍼티",file:"class.cs",code:`using System;

class Person {
    public string Name { get; set; }
    public int    Age  { get; private set; }

    public Person(string name, int age) {
        Name = name;
        Age  = age;
    }

    public void Greet() {
        Console.WriteLine($"안녕하세요, {Name}입니다.");
    }

    public bool IsAdult => Age >= 18;
}

class Program {
    static void Main() {
        var p = new Person("홍길동", 20);
        p.Greet();
        Console.WriteLine($"성인: {p.IsAdult}");
    }
}`},
],
java:[
{name:"Hello World",file:"Hello.java",code:`public class Hello {
    public static void main(String[] args) {
        String name = "홍길동";
        int    age  = 20;

        System.out.println("이름: " + name);
        System.out.println("나이: " + age);
        System.out.println("Hello, World!");
    }
}`},
{name:"클래스와 상속",file:"Animal.java",code:`class Animal {
    protected String name;
    protected String sound;

    public Animal(String name, String sound) {
        this.name  = name;
        this.sound = sound;
    }

    public void speak() {
        System.out.println(name + ": " + sound + "!");
    }
}

class Dog extends Animal {
    public Dog(String name) {
        super(name, "멍멍");
    }

    public void fetch() {
        System.out.println(name + "이 공을 가져옵니다!");
    }
}

class Main {
    public static void main(String[] args) {
        Dog dog = new Dog("바둑이");
        dog.speak();
        dog.fetch();
    }
}`},
],
custom:[],
};

export const KEYWORDS = {
  html:['html','head','body','div','span','h1','h2','h3','p','a','img','input','button','form','table','tr','td','th','thead','tbody','ul','ol','li','nav','header','footer','main','section','article','aside','title','meta','link','script','style','class','id','href','src','alt','type','name','value','placeholder','action','method','label','select','option','textarea','canvas','video','audio','figure','figcaption','strong','em','br','hr','iframe','doctype','charset','viewport','content','rel','integrity','crossorigin'],
  css:['display','flex','grid','block','inline','position','relative','absolute','fixed','sticky','margin','padding','border','width','height','color','background','font-size','font-weight','font-family','text-align','justify-content','align-items','gap','flex-wrap','overflow','z-index','opacity','transform','transition','animation','border-radius','box-shadow','cursor','pointer','media','hover','focus','active','inherit','auto','none','center','flex-start','flex-end','space-between','max-width','min-height','line-height','letter-spacing','text-decoration','grid-template-columns','border-collapse','box-sizing','rgba','calc'],
  js:['const','let','var','function','return','if','else','for','while','do','class','extends','new','this','super','import','export','default','async','await','Promise','try','catch','throw','typeof','instanceof','null','undefined','true','false','Array','Object','String','Number','Math','Date','JSON','console','document','window','fetch','setTimeout','addEventListener','querySelector','forEach','map','filter','reduce','find','includes','push','pop','splice','slice','sort','join','split','parseInt','parseFloat','toString','length'],
  python:['def','class','return','if','elif','else','for','while','import','from','as','with','in','not','and','or','True','False','None','lambda','try','except','finally','raise','pass','break','continue','print','len','range','list','dict','tuple','set','str','int','float','bool','isinstance','open','self','enumerate','zip','map','filter','sorted','append','extend','format','strip','split','join'],
  c:['int','float','double','char','void','return','if','else','for','while','do','switch','case','break','continue','default','struct','typedef','const','static','sizeof','NULL','printf','scanf','include','define','malloc','free','strlen','strcmp','strcpy'],
  cpp:['int','float','double','char','bool','string','void','return','class','struct','public','private','protected','virtual','override','new','delete','nullptr','const','static','auto','vector','map','cout','cin','endl','include','std','push_back','size','begin','end','sort','template','typename','namespace','using'],
  csharp:['int','float','double','char','bool','string','void','return','class','interface','public','private','protected','static','virtual','override','new','this','base','null','true','false','var','using','namespace','async','await','Task','List','Dictionary','Console','foreach','try','catch','finally','throw','get','set','linq','where','select','from'],
  java:['int','float','double','char','boolean','void','return','class','interface','extends','implements','public','private','protected','static','final','abstract','new','this','super','null','true','false','import','package','String','ArrayList','HashMap','System','println','try','catch','finally','throw','throws','for','while','if','else','switch','case','break','continue','override','instanceof'],
};

