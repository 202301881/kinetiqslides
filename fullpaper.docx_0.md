# **KinetiQ Slides: An Interactive Presentation Software for the Faculty of Cavite State University - Laboratory Science High School** 

Undergraduate Thesis 

Submitted to the Faculty of the 

College of Engineering and Information Technology Cavite State University Indang, Cavite 

In partial fulfillment 

of the requirements for the degree of Bachelor of Science in Information Technology 

**PAUL ALJON B. LOCSIN KEITH RAVEN C. MONTENEGRO KAREN JOYCE D. NOVICIO** 

May 2026 

# **INTRODUCTION** 

Education serves as one of the most important foundations for individual development and social progress. It allows learners to acquire knowledge, skills, values, and competencies needed for academic growth and lifelong learning. UNESCO describes education as a fundamental human right and a lifelong process that equips learners with the knowledge, skills, and values needed to build a better future (UNESCO, 2023). Because teachers serve as the main facilitators of learning, their ability to prepare effective instructional materials directly affects the quality of classroom instruction. In the modern classroom, instructional materials are no longer limited to printed handouts, textbooks, and handcrafted charts. Digital educational materials such as videos, online modules, interactive software, and presentation tools are now widely used to support the teaching and learning processes of the students. Among these tools, presentation software has become one of the most common platforms used by teachers in delivering lessons, explaining concepts, and organizing classroom discussions. However, the preparation of digital presentation materials can add to teachers' workload. Teachers are not only expected to teach inside the classroom but also to prepare lesson plans, create learning materials, assess student performance, accomplish administrative tasks, and adjust to curriculum requirements. In this context, any tool that requires excessive time, technical skill, or repeated manual editing may increase the burden placed on teachers instead of helping them improve instruction. 

Presentation tools such as Microsoft PowerPoint, Canva, and Google Slides are commonly used in classroom instruction because they are familiar and accessible. However, a review of existing tools identified several limitations in these platforms, particularly in terms of interactivity, animation control, and authoring efficiency. Although 

interactive and animated presentations can improve student engagement, motivation, and conceptual understanding, teachers may not fully maximize these features because creating them often requires time, technical knowledge, and complex workflows, and sometimes paying for the advanced features, which is not a good thing for most teachers. (Ploetzner et al., 2021; Schneider et al., 2023; Shatri & Shala, 2022). These limitations show the need for a teacher-centered software that can simplify the creation of interactive and dynamic presentations 

Cavite State University – Laboratory Science High School, also known in abbreviated form as CvSU-LSHS, is an institution located inside the premises of Cavite State University, Don Severino Delas Alas Campus. It is an institution that has an enhanced curriculum for Science, Mathematics, and Research. With this, they have been known for the excellent performance in STEM education in the AY 2022-2023 National Achievement Test. It currently houses 18 faculty members, the school principal, and the 4 teacher aides. 

In a survey (see Appendix 1) conducted with the faculty members of Cavite State University - Laboratory Science High School, the researchers gathered evidence on how they interact with the current presentation tools, and how it affects their workflow and lesson delivery to their students. Teachers primarily use Microsoft PowerPoint to create their presentation, as it is the main available tool they can use to deliver their lessons digitally, and where they can easily export or share them to the class after discussion. Each teacher handles various subjects to teach under the Secondary Education subjects list. Microsoft PowerPoint is mainly used to deliver their lessons due to strong dependence on it, as well as its accessibility, given that Microsoft PowerPoint and related operating system-specific productivity tools are built into the installation of the operating system itself. 

Based on their responses, they regularly create or revise their presentation files on a weekly basis to accommodate the expected pacing of the Lesson Plans and the Academic Calendar. Hence, they usually produce two to five presentations per week, and spend one to several hours preparing their instructional materials. This reflects how they are having difficulty in creating good presentations mainly due to time constraints (see Appendix Figure 1). 

In addition, teachers believe that visual aids, structured presentations, and interactive elements improve classroom discussions and student engagement, as they believe that digital presentation tools contribute to better knowledge delivery and help students comprehend lessons more clearly. Thus, the respondents admit that they often spend more time designing their presentations to cater to the students’ needs and correlation to the topic, in an attempt to bring the lessons to the presentation design itself (see Appendix Figure 2). 

Furthermore, while teachers report the usage of interactive elements in their presentation based on their current tools, they do admit that the interactivity of their presentation is still relatively basic and has limited scope and expansion. In line with this, they are still having a hard time implementing even the basic interactive features present in the current software due to the difficulty it is to set them up, given that they are dealing with more than 4 presentations that cater to different subject contexts (see Appendix Figure 3). 

Despite this, they do show recognition of the fact that Interactive Components are crucial in making better presentations, and agree that increasing the amount of interactive elements present in their tools will help them enhance their teaching experience, as well as student engagement. Hence, this study proposes the development of a Dynamic- 

Interactive Presentation-Animation Desktop Software, bearing the name KinetiQ Slides, that addresses the limitations of existing presentation tools. The system aims to support teachers by reducing the time and effort required in preparing interactive presentations while improving classroom engagement through animation, interactive activities, and basic engagement tracking. 

# **Objectives of the Study** 

This study aims to design and develop a Dynamic-Interactive PresentationAnimation Desktop Software, named KinetiQ Slides, that improves classroom engagement through interactive components and reduces teachers' presentation authoring time through efficient and user-friendly features. 

Specifically, the study aims to: 

1. Identify the problems experienced by the clients in creating presentations using their current tools, particularly regarding classroom engagement, authoring efficiency, and animation complexity 

2. Analyze the data gathered, and formulate them into a working software; 

3. Design the system with the following features that address the identified problems: 

   - a. Simplified User Interface that caters to modern UI standards and user experience; 

   - b. Interactive Components that allows slides to be dynamic and interactive during presentation, including text inputs, buttons, draggable objects, quiz components, and event triggers; 

   - c. Simplified Animation Control Panel that allows users to easily create animations without component overload; 

4. Develop the system as designed using TypeScript for front-end, Rust for backend, and Tauri for desktop integration framework; 

5. Test the software through unit, integration, and system testing to verify the functionality of all identified features and requirements; 

6. Evaluate the system based on ISO 25010 software quality standards; 

7. Create an implementation plan for the deployment of the system. 

# **Purpose and Description** 

KinetiQ Slides aims to provide the teachers a more flexible and intuitive way to create their presentations, in addition to the interactivity tools that they can use to enhance their presentation, where students can directly interact with it during the live session. 

Given this, KinetiQ Slides, an Interactive-Dynamic Presentation Software has the following capabilities: 

1. Create presentations on the fly without the need to sign in of any accounts, as the software is built to be usable offline, and all features be accessible upon installation. Thus, teachers can utilize the new features to be added to enhance their presentations. 

2. Include the main feature of the software, which is the Interactivity Components. This includes the following but not limited to text inputs, buttons, object dragging, and event triggers. These are programmed to be user-friendly and 

easy to understand so they don’t have to rely on macros or external scripts to make their presentations interactive. 

3. Implement and modify animation behavior for each object, and an optional hook can be used to either make it run on the fly or control its behavior based on user action inside the presentation; 

4. Allow the users to control the overall behavior of the software, including but not limited to the user interface components, file handling, and color themes. For system-critical options, a warning sign will be displayed to the users, prompting them to confirm the changes or revert back if in case they have no idea what the function is. 

With all these features in mind, these features and functions are patterned and planned to be the solutions to the existing problems described by the teachers of CvSU-LSHS. By utilizing these features presented, teachers will be able to deliver their lessons clearly and with added interactive sessions where student can directly interact with the set objects inside the live presentation feed. Thus this will foster more engagement in the learning session of the students, while reducing the workload of the teachers in creating their presentations. 

# **Significance of the Study** 

The significance of this study lies in its potential to improve the teaching and learning process through the development of KinetiQ Slides. In the context of the Philippine basic education system, where teachers are expected to meet the demands of the K-12 curriculum while managing increasing administrative responsibilities, the need for practical and efficient digital tools has become more pressing. The Department of 

Education's continued push toward technology-integrated instruction further highlights the relevance of developing locally responsive and teacher-centered software solutions. 

For **teachers** , the proposed system will provide a more efficient and user-friendly tool that reduces presentation preparation time while enhancing the quality of instructional delivery. By streamlining the creation of animated and interactive materials, the system allows teachers to focus more on instruction rather than on technical preparation. 

For **students** , the integration of interactive and animated elements is expected to increase engagement, active participation, and conceptual understanding. These features support varied learning styles and promote a more dynamic classroom experience. In addition, students are also welcome to use the software for personal projects or student presentations, which can help them build interactive presentations to add enhanced engagement to the occurring presentation. 

For **educational institutions** , particularly those in the basic education sector, the study contributes to the adoption of practical and accessible digital tools that support modern teaching strategies without requiring expensive subscriptions or constant internet connectivity. Thus, as the software is capable of being usable offline, this can also help the institutions in areas where Internet Access is difficult to achieve, so that schools will be able to deliver lessons and achieve interactivity in the level similar to schools found in urban areas. 

For **future researchers** , this study may serve as a reference in the development of similar educational technologies and in further exploring the relationship between interactivity, authoring efficiency, and learning outcomes in Philippine classroom settings. In addition, this study can also serve as the reference for the technological stack used to develop the software, as part of the development will discuss the usage of Rust in 

developing the software, most notably how Rust was utilized to create a sophisticated software with smaller bundle size. 

# **Time and Place of the Study** 

The study will be conducted during Academic Year 2025–2026. This period will cover all phases of the research, including the pre-software development evaluation, the design and development of the proposed system, and the evaluation and testing phases. The timeline is structured to allow sufficient time for data gathering, iterative software development, and the collection of user feedback from the respondents. 

The study will be carried out at Cavite State University Laboratory Science High School (CvSU LSHS), located at the Cavite State University Main Campus in Indang, Cavite. This institution was selected as the locale of the study because its faculty members regularly prepare and use digital presentation materials in classroom instruction, making them appropriate and qualified respondents for both the pre-development evaluation and the system usability assessment. 

The pre-software development evaluation, which involves the distribution and retrieval of survey questionnaires, will be conducted on-site at CvSU LSHS. The software development phase will be conducted by the researchers independently. The final evaluation of the developed system will also take place at the same institution, where the faculty respondents will interact with the prototype and provide feedback on its usability, performance, and effectiveness. 

# **Scope and Limitations of the Study** 

This study will focus on the development of KinetiQ Slides intended to help teachers create interactive and animated classroom presentations more efficiently. 

The system will be designed for desktop use contains major modules: file management and serialization, object state management, animations and transitions, interactive components, templates management, interface management, presentation management, and system settings 

File management and serialization module handles the processing of presentation files, from file creation, presentation object serialization, thumbnail processing, and writes to the storage device. It mainly controls how the objects is serialized to object notation alongside its properties, where the file is stored, capture slides for thumbnails, and process them for zipping as custom file name 

Object State Management Modules involve how objects will be rendered upon startup, during editing phase, presentation, and exporting. This manages how the objects in each presentation slide is handled, and what properties do they contain. In addition, this module manages how the File Management Module will handle exports in other file formats such as PDF, Microsoft PPTX, PNG, and other valid files. 

Animations and Transitions Module will contain all of the built-in object animations and slide transitions that can be applied to valid objects. It also contains customization properties that allows the users to control or modify the behavior of each animation by providing them the tools needed to achieve their needs. It will also contain object hooks function needed to apply these animations to a specific interactive component found in the Interactive Components Module, allowing them to further create controlled animations based on the interactive elements hooked to them. 

Template Management Module handles how the templates will be displayed and how elements in the templates are initially rendered before modifications. They are simply the built-in presentation files that can be used by the user for rush projects. 

However, they have a function that will make the user use a copy of the template instead of the actual template file, thus this will prevent the users from accidentally modifying a built-in template that might affect their experience. This module also handles custom template creation, since they may have different file formats, hence they will be saved in a different directory. 

The Interface Management module handles the user interface and the user experience of the software itself. This ranges from the color theme, font size, font type, and component positioning. The system is in dark mode in default to cater for users who are more into dark mode, although it can be switched to light mode. The font size is adjusted carefully to cater to the readability of labels and to prevent text overflow for the labels. Font type is usually set to the operating system’s default font display, although the software may support custom font display, but only limited to valid ones. Component position houses the customization of the user interface style that caters to users’ preference, and controls how they are displayed dimension-wise and positionwise. 

Presentation Management Module will handle window management for the presenters’ view and the audience’s view. This will control what the audience will see in case they are to test a presentation feed that contains an interactive object, most especially the text inputs. It will also manage presentation status, which controls from what slide to present, and how to present them as well. 

Systems Settings Module will house all of the system-level options and customizations the users can control to cater to their user experience in making the software. It contains settings for the user interface, file management, text proofing, and 

object state. These settings can directly affect how presentations are made, so for critical options, users will be warned for it. 

The system is not connected to the Internet in any levels the system will have. Meaning it is not going to let the user create their account to use the software, nor connect to the internet first to enable features. All of the components here will be available offline after installation, hence no user data will be collected. Meaning, the software is not going to use any database platform, instead it will use the operating system’s file system module to store the presentation files the user will create. Furthermore, the final prototype of the software will not include network-related components. Features that require online synchronization, cloud storage, real-time multi-user collaboration, live internet-based classroom participation, or serverdependent functions will be excluded from the final prototype. The system will focus mainly on offline desktop-based presentation authoring, animation control, interactive elements, and basic local engagement tracking. 

Given that the software is not going to be connected to the Internet, any issues or bugs users might encounter have to be reported first to the valid address the researchers will provide. Meaning the software is not going to have a built-in bug report system to automatically send bug reports to the researchers themselves. 

KinetiQ Slides is intended to be used by the users whose primary presentation device is either a laptop or a personal computer for editing. Meaning, the researchers are not going to develop a mobile port of the system, as it will add overhead to the development life cycle, thus a lot of features has to be compromised due to the current limitations of mobile devices. 

The study will be limited to the faculty members of Cavite State University Laboratory Science High School. Since the school has less than 20 faculty members in service for this study, the number of respondents will also be limited to the current population. Therefore, the findings of the study will reflect the needs and experiences of the selected locale and may not fully represent the conditions of teachers from other schools or institutions. 

The study will also be limited by context-related constraints that may affect teachers' workflow, such as school administration policies, scheduling concerns, and transportation-related issues that may influence the availability of respondents or the conduct of data gathering. These constraints will be considered in interpreting the results of the pre-software development evaluation. 

# **Conceptual Framework** 

KinetiQ Slides is a culmination of the solutions that helps the users enhance how their presentation looks, in a sense that native interactivity is its firsthand feature that is incorporated to every presentation they create. Besides being an alternative form of presenting lessons, it is a new way as well of exploring how classroom discussion should evolve, such that students are now leaning more on visual representation of concepts with interactive objects rather than on the more common text-based presentations or viewable media presentations. 

Taking the problem statements into the consideration, the researchers are leaning 

into a more descriptive, observational way of collecting results for the evaluation of the prototype rather than quantifying observations from the same user in different contexts. This ensures that the results gathered for the evaluation contains more valuable information in regards to the usability, performance, and usefulness of the software. 



<!-- Start of picture text -->
RontodgeINPUTReqararonts aguementsPROCESS Aral OUTPUT<br>+ Interactive + Online Survey KinetiQ Slides: An<br> Prtonate Tok * None unconl Requremens eyes)<br>: Techer Woroed yes Dion<br>|+ File Serialization + Wireframe IMPACT<br>Gree: Pater Compatban Syatam Development<br>+EF Applicationinndeg tnacerasentProgramming Interface SetardleeabsToes + Increase Presentation Quality<br>‘Software Requirements Integration + IncreasStudent Engagem e nt<br>i"+ JavaScripton ‘System Evaluation<br>Object Notation S180 28010<br>eae<br>Band Greonsek Animation Patorm<br>Hesnaing<br>Novos<br>Hardware Requirements<br>+ Laptoptw i h 2n Operating1 SaeedStems oom<br>S04) et coro Tn Gon 8<br>SeraansTe abd Stops<br>‘G0 S30 Strnge<br><!-- End of picture text -->

Figure 1. Conceptual Framework of the KinetiQ Slides: An Interactive-Dynamic 

Presentation Software 

# **Definition of Terms** 

For better understanding of the study, the following terms are defined operationally: 

**Authoring Time** refers to the amount of time spent by teachers in creating, editing, organizing, and finalizing presentation materials before classroom use. 

**Desktop Software** refers to a computer application that can be installed and used on a desktop or laptop computer without depending mainly on internet connectivity. 

**Engagement Analytics** refers to the basic tracking and analysis of student interaction during a presentation, such as participation in interactive components, responses to activities, and other recorded user actions. 

**Interactive Components** refers to presentation elements that allow users to actively participate instead of only viewing static slides. These may include quizzes, drag-anddrop tasks, clickable buttons, input fields, and activity-based slide elements. 

**Pre-Software Development Evaluation** refers to the initial assessment conducted before the development of the software. In this study, it involves gathering data from CvSU LSHS faculty members regarding their current experiences, needs, and difficulties in using presentation tools. 

**Subject-Specific Templates** refers to ready-made presentation layouts designed for specific subject areas. These templates are intended to help teachers create structured lesson materials more efficiently. 

**Teacher Workload** refers to the tasks and responsibilities handled by teachers, including lesson planning, classroom instruction, preparation of instructional materials, assessment of learners, and administrative duties. In this study, it specifically relates to the time and effort teachers spend preparing presentation materials. 

**Trigger-Based Animation** refers to an animation feature that allows visual elements to move, appear, disappear, or change based on a specific user action, such as clicking a button or selecting an object during a presentation. 

# **REVIEW OF RELATED LITERATURE** 

# **System Technical Background** 

This section will discuss the technical details of KinetiQ Slides. It will define what frameworks were used, from what hardware it will be developed from, and from what operating systems it can work on. 

Microsoft Visual Studio Code is an open-source integrated development environment that supports debugging, syntax highlighting, intelligent code completion, and version control management across an array of supported languages. It also supports Extensions Management for additional features developers needed for their specified experience and efficiency in developing their systems. 

TypeScript, also known as TS, is a free, open-source programming language developed by Microsoft as a syntactic superset of JavaScript. It adds the static typing with type annotations across different data types, allowing developers to catch errors, bugs, and issues early on. This is to ensure that developers do not have to worry about guessing what data type a variable is, which is a common pain points encountered from the class of interpreted languages. As TypeScript is a superset of JavaScript, any JavaScript code is a valid TypesScript code as well, and it transpiles to JavaScript, so it can be run through any environment supporting JavaScript, such as Node.js, Buns, web browsers, or Deno. 

Rust is a multi-paradigm, general-purpose compiled programming language designed for performance, type safety and memory safety. It also has its own package manager called Cargo, similar to JavaScript’s Node Package Manager or npm. It is commonly used in systems programming, application development, and embedded systems. Its performance is comparable as well to that of C and C++ thanks to its nature being a statically-typed language, although conventions for type setting differs vastly from that of C-based languages. 

Tauri is a cross-platform, open-source application development framework that allows the developers to create desktop or mobile applications using the JavaScript and its related web stack, mainly HTML and CSS. It is frontend-independent, meaning it supports any JavaScript frameworks in developing the user interface. It can also deeply integrate to mobile systems through Swift for iOS and Kotlin for Android. It uses the operating system’s native webview rendering engine, its bundle size is relatively small, allowing it to run as well on lower-grade devices. 

React.js is a free, open-source frontend library that enables the development of user interface parts as a form of reusable components. It is currently maintained by Meta, and one of the most popular web technologies for creating fast, scalable, and interactive web applications. It also features Virtual Document Object Model management, or Virtual DOM, where instead of manipulating or refreshing the entire browser’s DOM directly, React creates a “virtual” copy in the memory, allowing updates on only specified parts of the system, which actually boosts performance when complex components are present. 

GreenSock Animation Platform, also known as GSAP, is a free, open-source animation framework that allows developers to create dynamic animations inside the websites they are developing. It acts as a professional-grade animation engine that can manipulate anything it touches, from CSS, SVG components, and all the way to any JavaScript objects, offering superior control over animations compared to standard CSS transitions 

Anime.js is a fast, multipurpose and lightweight animation library capable of animating anything, from HTML, CSS, any JavaScript objects, SVG, all the way to WebGL components. It is known for its simple yet powerful API, allowing developers to create complex, sequenced animations with features like keyframes, staggering and easing, making it popular for interactive web design. 

Konva is an HTML5 canvas rendering framework that extends 2D context by enabling canvas interactivity for desktop and mobile applications. It offers capabilities on interactivity such as event handling, caching, and other functions related to the development of interactive websites. 

# **Related Literature** 

Mayer (2024) explained that the Cognitive Theory of Multimedia Learning remains relevant in designing instructional materials that combine words, graphics, animation, narration, and other visual elements. The study emphasized that multimedia learning is effective when instructional materials are structured in ways that support cognitive processing instead of overwhelming learners. This is relevant to the present study because KinetiQ Slides is not merely a presentation tool but an animation-enhanced lesson authoring software. Its animation, template, and multimedia features should therefore be guided by principles that help students understand concepts clearly rather than distract them with unnecessary effects (Mayer, 2024). 

Çeken and Taşkın (2022) conducted a systematic review of multimedia learning principles across traditional, virtual reality, and augmented reality environments. Their review analyzed 136 journal articles using PRISMA guidelines and found that multimedia principles remain important across different learning platforms. This supports the need for KinetiQ Slides to provide templates and authoring features that guide teachers in designing clear, organized, and instructionally sound multimedia lessons. The study also supports the idea that educational software should not only provide visual tools but should help teachers apply effective multimedia design principles (Çeken & Taşkın, 2022). 

Staneviciene and Žekienė (2025) reviewed the use of multimedia in higher education and found that multimedia technologies can improve engagement, motivation, and learning outcomes when they are integrated with clear pedagogical strategies. Their 

study is useful for the present research because KinetiQ Slides aims to combine visual media, interactive components, and animation in one software environment. The study suggests that multimedia tools should be intentionally connected to teaching objectives, which supports the proposed inclusion of subject-specific templates and structured authoring workflows in KinetiQ Slides (Staneviciene & Žekienė, 2025). 

Hodaifah, Widodo, and Prahani (2025) conducted a systematic literature review on the implementation of interactive multimedia to improve elementary students’ scientific literacy. Their review emphasized that interactive multimedia can present science content visually and actively involve students in the learning process. This is relevant because KinetiQ Slides includes subject-specific templates for science, mathematics, language, and technology lessons. For science-related lessons especially, animation and interaction can help explain processes, systems, and cause-and-effect relationships that may be difficult to teach through static slides alone (Hodaifah et al., 2025). 

Balalle (2024) conducted a systematic literature review on student engagement in technology-based education, focusing on gamification, online and distance learning, and other educational technology factors. The review used studies from Scopus and PubMed and showed that educational technologies influence student engagement in different ways. This supports the present study because KinetiQ Slides aims to enhance student engagement through interactive components such as quizzes, mini-activities, and clicktriggered tasks. The study also suggests that engagement should be treated as a measurable construct rather than a general impression, which supports the need for engagement analytics in KinetiQ Slides (Balalle, 2024). 

Johar, Kew, Tasir, and Koh (2023) reviewed learning analytics studies related to student engagement and learning performance. Their review found that learning analytics can help identify different types of engagement and support better understanding of students’ learning behavior. This is directly connected to the proposed interaction logging 

and analytics feature of KinetiQ Slides. If the software records student responses, activity completion, quiz attempts, and participation patterns, teachers can make more informed decisions about student engagement instead of relying only on observation (Johar et al., 2023). 

Akpen and colleagues (2024) conducted a systematic review on the impact of online learning on student engagement and performance. Their review emphasized that the quality of digital tools, internet access, and student motivation influence the effectiveness of online learning. This finding is relevant because many interactive presentation platforms depend on stable internet access. KinetiQ Slides, as a desktopbased tool, can address this limitation by allowing teachers to create and present interactive lessons even in low-connectivity environments, provided that its interactive features can function locally or with minimal internet dependence (Akpen et al., 2024). 

Hu (2025) reviewed factors that influence online learning engagement from the learner’s perspective. The review identified motivation, digital literacy, emotions, selfefficacy, self-directed learning, task characteristics, digital platforms, equipment, collaboration, and interaction as important factors. This supports the present study because KinetiQ Slides’s effectiveness will not depend only on animation or visual design. It must also consider platform usability, task clarity, student interaction, and the availability of school equipment. The study strengthens the argument that engagement is affected by both learner factors and tool design (Hu, 2025). 

Zafeer, Maqbool, Yu, and Maqbool (2025) studied the impact of digital learning tools on student engagement and achievement in middle school science classes. Their cross-sectional survey involved 309 middle school science teachers from 45 public schools in Punjab, Pakistan. The study found that access to technology, teacher digital competency, and frequent use of digital tools positively influenced student engagement and achievement. This is relevant to KinetiQ Slides because it shows that digital tools can 

support classroom engagement, but their effectiveness depends on teacher capability and students’ access to technology (Zafeer et al., 2025). 

Anggoro and Pratiwi (2023) studied university students’ perceptions of Pear Deck as an interactive response system in an English language course. Their mixed-method study involved 320 students and found that students generally perceived Pear Deck as engaging, easy to use, and helpful for learning. This study supports KinetiQ Slides’s goal of integrating interactive presentation features directly into the software. It also emphasizes the importance of ease of use, since interactive tools are more likely to be accepted when students and teachers can use them without excessive technical difficulty (Anggoro & Pratiwi, 2023). 

Anggoro and Pratiwi (2025) examined students’ perceptions of Pear Deck interactive slides in blended and fully online flipped EFL classrooms. The study involved 490 students and showed that interactive slides can be used across different instructional settings. This is relevant because KinetiQ Slides can support both face-to-face and blended lesson delivery. The study also supports the idea that interactive slides can help students participate during instruction, especially when slide content includes response features rather than functioning as one-way presentation material (Anggoro & Pratiwi, 2025). 

Efendi (2024) investigated Nearpod as a means of promoting students’ engagement in English class. The study found that Nearpod could support engagement, but stable internet connection was necessary for effective use. This finding is important for KinetiQ Slides because it highlights a common limitation of web-based interactive presentation tools. A desktop-based alternative that can run smoothly on school devices may be useful in classrooms where internet connectivity is unstable or unavailable. Therefore, KinetiQ Slides’s low-spec and offline-oriented compatibility can be justified through this limitation (Efendi, 2024). 

Muniroh, Metaria, and Zubaidi (2024) studied Nearpod in Foreign Language for Specific Purposes classes and found that it significantly enhanced overall student engagement. Their findings showed positive effects on behavioral, emotional, and social engagement, although cognitive engagement did not significantly improve. This is relevant because KinetiQ Slides’s analytics feature should avoid measuring engagement only through visible participation. The study suggests that interaction logs and participation metrics should be interpreted carefully, since students may appear active without necessarily achieving deeper cognitive engagement (Muniroh et al., 2024). 

Salvador-Cisneros and Conza Armijos (2022) studied the implementation of Nearpod for formative assessment in teacher education. Their work supports the use of interactive platforms for checking understanding during instruction. This is important for KinetiQ Slides because one of its proposed features is the integration of quizzes, miniactivities, and other classroom components. Through these tools, the software can help teachers assess learning during lesson delivery instead of waiting until after the lesson. The study supports the value of embedded formative assessment in interactive presentation systems (Salvador-Cisneros & Conza Armijos, 2022). 

Deshmukh (2025) explored Mentimeter as an interactive presentation software in educational settings. The study highlighted live polls, quizzes, and word clouds as features that promote participation and active learning. This supports KinetiQ Slides’s planned inclusion of interactive components because real-time response tools can transform presentations from passive lectures into participatory classroom experiences. However, Mentimeter is primarily web-based, so the present study can argue for a desktop-based tool that provides similar engagement functions with reduced dependence on external platforms (Deshmukh, 2025). 

Khan and colleagues (2025) reviewed Mentimeter as a tool for student engagement and active learning. Their review found that Mentimeter can enhance student 

engagement, collaboration, participation, and formative assessment through interactive and anonymous response features. This is relevant to KinetiQ Slides because quick response collection and visual feedback may encourage students to participate. The study also identified challenges such as technical issues, cost, and training needs, which supports the development of a simpler and more teacher-centered presentation tool (Khan et al., 2025). 

Ayandibu (2025) compared Mentimeter, Google Forms, Socrative, and Kahoot in higher education teaching and learning. The study examined the strengths and weaknesses of these tools in terms of utility, functionality, and effectiveness in improving engagement. This is relevant because KinetiQ Slides may draw from the strengths of different interactive tools while reducing the need for teachers to switch between multiple platforms. The study supports the idea that an integrated software environment can reduce fragmentation in lesson delivery and improve workflow efficiency (Ayandibu, 2025). 

Pichardo and colleagues (2021) studied students and teachers using Mentimeter as a technological innovation during the COVID-19 and post-pandemic period in higher education. Their study is relevant because it shows how audience response systems can support teaching continuity, participation, and interaction in technology-mediated learning environments. For KinetiQ Slides, this supports the integration of interactive response mechanisms into presentation software. It also strengthens the idea that interaction tools became more important after the widespread shift toward digital and blended learning (Pichardo et al., 2021). 

Mdlalose, Ramaila, and Ramnarain (2022) examined the use of Kahoot! as a formative assessment tool in science teacher education. Their study supports the use of game-based questioning and immediate feedback in instructional settings. This is relevant because KinetiQ Slides can include quiz-based mini-activities that provide teachers with 

quick information about student understanding. The study also supports the importance of formative assessment features in digital lesson delivery tools, particularly in science and other concept-heavy subjects (Mdlalose et al., 2022). 

The Department for Education (2025) reported that educational technology can reduce workload, increase inclusivity, and support students’ digital skills, but effective adoption depends on infrastructure, staff capability, barriers to use, and school readiness. This is relevant to KinetiQ Slides because the proposed software must work within real school conditions, including limited devices, inconsistent internet, and varying levels of teacher digital literacy. The report supports the study’s emphasis on low-spec compatibility, simple navigation, and practical teacher-centered design (Department for Education, 2025). 

UNESCO (2023) emphasized that technology in education should be used based on evidence, equity, inclusion, scalability, and appropriateness. The report warned that technology can either support learning or worsen exclusion depending on access, governance, and implementation. This supports the present study because KinetiQ Slides should not be developed as a high-end tool for ideal classrooms only. Instead, it should be accessible for schools with limited resources and should support inclusive, practical, and curriculum-aligned instruction (UNESCO, 2023). 

The OECD TALIS 2024 report discussed teachers’ working conditions, stress, workload, classroom demands, and the increasing role of digital tools and artificial intelligence in teaching. This is relevant because KinetiQ Slides aims to reduce teacher authoring time through templates, simplified workflows, and reusable interactive components. The report supports the need for educational technologies that reduce teacher workload instead of adding new technical burdens. It also strengthens the importance of evaluating the software not only through student engagement but also through teacher usability and authoring efficiency (OECD, 2025). 

Daga, Abrigo, and Lingatong (2025) examined the impact of curriculum reform on teacher workload in selected Philippine public schools. Their study focused on teacher time allocation, emotional wellbeing, and daily work patterns under the revised K to 10 curriculum. This is highly relevant to the local context of the present study because KinetiQ Slides responds to the need for efficient lesson preparation and delivery under curriculum demands. The study supports the argument that teacher-centered tools should reduce preparation time and help teachers manage changing instructional requirements (Daga et al., 2025). 

Belloula (2025) studied the use of artificial intelligence in lesson planning and found that AI tools can reduce teacher workload, improve lesson quality, and increase student engagement. Although KinetiQ Slides is not necessarily an AI-based software, the study supports the broader principle that educational technology should reduce repetitive preparation tasks and allow teachers to focus on meaningful instruction. This supports KinetiQ Slides’s planned features such as pre-built templates, reusable components, and simplified authoring workflow (Belloula, 2025). 

Shi, Sin, and Wang (2025) studied teacher professional development in digital pedagogy for inclusive education and examined its effects on teacher competence, selfefficacy, and work well-being. Their mixed-method study supports the idea that teachers need both usable digital tools and sufficient competence to use them effectively. This is relevant because KinetiQ Slides should not only include advanced features but should also be designed in a way that teachers can learn and apply confidently. A shallownavigation interface and clear templates may help reduce user stress and improve adoption (Shi et al., 2025). 

Masoumi and Noroozi (2025) conducted a systematic review on early-career teachers’ professional digital competence. Their review found that teachers face challenges when using digital technologies in practice and that digital competence 

develops through experience, support, and contextual factors. This is relevant because a teacher-centered presentation software must be easy enough for novice teachers while still useful for experienced educators. KinetiQ Slides’ authoring workflow should therefore reduce unnecessary complexity and support teachers who may have different levels of digital skill (Masoumi & Noroozi, 2025). 

# **Related Studies** 

Cherif (2025) examined the impact of interactive multimedia tools such as Canva, Powtoon, and learning games on young learners’ academic achievement and classroom behavior. The study used a mixed-method approach, including pre-test, post-test, and questionnaire data, and found that interactive multimedia improved academic achievement and supported classroom engagement. This supports the present study because KinetiQ Slides targets K–12 classroom instruction, where interactive and visually rich materials can help learners participate more actively. However, the findings also imply that such tools must be age-appropriate and easy for teachers to manage during actual lesson delivery (Cherif, 2025). 

Ahmadi, Mohammadi, Asadzandi, Shah, and Mojtahedzadeh (2023) reviewed student engagement indicators in learning management systems. Their study found that LMS log data can be used to measure engagement through indicators such as login behavior, course material access, assignments, assessments, and communication activities. Although KinetiQ Slides is not a full LMS, the study supports the use of systemgenerated data to measure student participation. This justifies the proposed analytics component of KinetiQ Slides, especially if it records interaction logs from quizzes, dragand-drop tasks, and classroom activities (Ahmadi et al., 2023). 

Gong et al. (2021) presents their Holoboard, a large-format pseudo-holographic interactive board for lecture classes. Their product focuses on classroom interactivity, and 

measured engagement metrics via preliminary and post testing. The results show increased engagement metrics among the students, and shows that an interactive tool can have a positive impact in students’ learning. However, this setup requires a large hardware component, which for the most part, is just equivalent to a school projector that only acts as a resizable monitor for teachers using laptops in their discussions. 

# **Synthesis** 

KinetiQ Slides is a form of presentation software, hence it shares properties found in related platforms such as Microsoft PowerPoint and Google Slides. It still contains all fundamental functions as most presentation tools will have, most especially anything that revolves around slide management, transition, animation, and presentation. However, the software is built neither as a replacement of the existing tools, nor a competitor product to the platforms that have a very big user base. Instead KinetiQ Slides is built as an alternative presentation platform for the teachers to use if they wanted to enhance their presentations by incorporating interactive objects inside of it. The literature mentioned above is the baseline to which the software was planned and designed, and the studies mentioned is the baseline to which the features and functions were formulated. Of all search queries that have been made to look for a close equivalent of the researchers’ proposal, none of them has resembled the infrastructure KinetiQ Slides has, so the researchers believe that this project is a new form of a software for teachers to try on. 

Taking the technical side of the paper, the researchers are also taking on the task of creating a software built on top of a relatively new language, whose syntax is totally foreign to what the researchers are self-taught for. Rust is also a form of compiled language, with the same level of performance and efficiency as C, but there are only a handful of desktop apps built around this language, besides the performance-critical tools that are only set to run on command line interfaces. Thanks to Tauri’s capabilities, the 

software will be able to be built using the foundational web stack, namely HTML and CSS, into the desktop platform. TypeScript will be used to develop the front-end and the surfacelevel application logic of the software, which has proven to be much more effective in catching issues and bugs, which could have been fatal if JavaScript is used instead. Given that TS has type safety as its baseline feature, the researchers will be able to safely instantiate data types among the source code to ensure that performance will be given to the users across different platforms, besides the main native Interactive features the software will provide to them. 

# **METHODOLOGY** 

This section will discuss the procedures to conduct the study, develop the software, test and evaluate its capabilities, and implement the software to the clients and to the general users. 

# **Requirements Analysis** 

Based on the locale of the research and the nature of the software, the researchers chose the teachers from the secondary level as the target clients for testing the software. These teachers, based on their responses, are currently using digital tools such as Microsoft PowerPoint to deliver their presentations and lesson across two operating systems, mainly Windows and macOS. They work on a set schedule provided by their respective office, shifting from classroom to classroom based on their assigned schedule and room assignment. 

To gather the data needed to build the software, the researchers deployed a Google Forms link containing the survey questionnaire through electronic mail, where it is received by the Guidance Counselor of the high school. It contained the consent section, the demographics about the specifics of their operating system, subjects they teach, and the length of their service in the institution. The main questions started with the Likert Scale, containing 14 questions, covering various sections of the research. The next section is a multiple choice questions that encompasses the introduction of the software that the researchers will build. 

KinetQ Slides does not require financial resources to build the system, as the software is built using the open-source frameworks and materials. This allows the researchers to save resources and dedicate it to the publishing of the document and on personal needs. 

The functional decomposition diagram (see Appendix Figure 1) shows the modules needed to make the software usable. Consisting of 7 major modules, they are wired to be integrated to each other while not affecting the others when errors occur. 

# **Software Designing** 

This section will discuss the detailed designing procedures needed to build KinetiQ Slides. 

KinetiQ Slides has 3 major pages, namely the Home Page, the Workspace Page, and the Back Page. Each pages has its own overlay components that appears for every component or function the user will use. 

The Home Page is the entry point of the software, and it contains 3 subsections. First is the Welcome header, where the user is greeted upon opening the application. It contains two buttons, one to create a new presentation, which redirects to the Workspace Page, and another to open a presentation file, where it opens the file manager of the operating system, allowing the user to open files that are not present in the Recent Files list. The second section is the template gallery. It houses all of the templates users can use to quickly create a presentation. It only shows the first five to prevent content overload. Lastly is the Recent Files list. It contains presentation files that were recently edited or created, arranged in descending order by edit date. It also displays its directory so the user knows where the file is saved. 

The Workspace Page is the working station of the presentation after the user either creates a new file or opens a recent file. It contains the Ribbon bar for accessing components and functions; the slide preview on the left side, which allows the user to see the preview of each slides; the right sidebar that contains component-specific functions 

and parameters, which allows the user to refine, modify, or control object property or behavior; the status bar that contains the number of slides, presentation mode, and the zoom factor; and lastly the central workspace pane, where all of the animation objects are rendered for editing. The workspace acts as the user’s interactive canvas, where they can create any form of presentations they want, or edit existing presentations. 

The Backstage houses all of the modifications that users can do, shown after the editing of the presentation file. It contains post-edit and system settings, depending on what the user needs. ‘Create New’ allows the user to create new presentations while the current presentation is open. ‘Save Presentation’ lets the user save their presentation file, although the Quick Access Toolbar, the keyboard shortcut, and the Autosave function allows the user to save the file without going to the Backstage. ‘Save As’ allows the user to control how the file will be saved if it is not in the set presentation file. From there an overlay window will be displayed, where user can choose and control how the file will be saved. ‘Presentation Info’ displays the presentation’s metadata or the general information about the presentation file. ‘Export To’ allows the user to export the file, usually into PDF file. This section will still trigger the overlay window, this time it will contain the controls for the export function. ‘System Settings’ allows the user to control how the software will behave, mainly in terms of the user interface and the function behaviors. This contains the functions needed to change the color theme, user interface and its components, shortcuts, and the performance settings needed to be adjusted. 

The initial design of KinetiQ Slides is to be drawn in Figma, a collaborative cloudbased designing tool dedicated to create user interfaces through real-time collaborations. The design that were created will be used as reference to build the software’s user interface, and taking note on the customizability of the user interface as a feature of the software. 

KinetiQ Slides is going to store the presentation files created by the user in the operating system’s storage device. Meaning, this and the substructure of the file format will serve as the ‘database’ of the software. Thus, the software will not be utilizing the Database tools for the development of the software, instead will use the Application Program Interface of Rust to directly communicate to the hardware, and store the presentation files the users will create. 

A standard KinetiQ Slides presentation file contains 3 sets of object properties, namely the Presentation, the Assets, and the Metadata. The Presentation Section contains only the Slide superobject, where it houses all of the slides the presentation has. A Slide component has Elements, basically objects that are drawn to the Slide. A particular Object contains properties such as references, positions, animation states, and interactive hooks if that object is hooked to an interactive object. The Animation and the Interactive Hooks are an array of objects in itself, which will contain the properties of an animation, such as starting position, end position, movement, timing, delay, smoothness, and other object states, while the Interactive hooks contain the source and target object, animation hook names, and the event names that will trigger a hook. 

The Assets section contains the references for the assets used to create the presentation, mainly media components such as audio, video, and images. Instead of directly embedding these files, which may blow up the file size, the software’s File Management module will only get the reference of the object through directory handling. This is so that the presentation file won’t blow up in size, and it will be easier and faster for the backend to set things up on file loading time. The Metadata section contains the general information about the file, which includes the following but not limited to date of creation, file size, location, and author. This is to ensure that the file is searchable in the 

file system and is capable of being rendered to the system itself, for modification or presentation purposes. 

The software architecture of KinetiQ Slides follows the procedural architecture in terms of serializing data and properties. It ensures that each property and setting value is saved to the file system to retain its modifications. In addition, these seven modules are controlled in the back of the application, where all information, warnings, or errors that may happen are rendered first before the changes are made. 


# **System Development** 

This section will discuss the detailed development procedures and components needed to build KinetiQ Slides. 

KinetiQ Slides will be developed in two operating systems, which offers the researchers a flexible development process across different platforms. Ubuntu 24.04 will serve as the main development platform, which offers faster performance and runtime environment for building Rust crates and Typescript modules, while Windows 11 23H2 will be used as a backup platform, and this will be used to compile and build the system. Windows 11 will also be used to distribute backups of the codebase to the researchers when system-level issues arise. 

KinetiQ Slides will be written in two programming languages, where a framework will be used to serve as Application Program Interface for these two languages. The frontend will be written in Typescript, which mainly offers type safety to prevent data typerelated bugs and issues. With that being said, all frameworks that will be used to develop the frontend supports Typescript annotations to provide clearer definitions on the codebase. The backend will be written in Rust, a memory-efficient, performant programming language used to create efficient programs. This language will be used to control the software’s system-level control, manage windows, communicate to the operating system’s file system, and execute complex procedures Typescript won’t be able to handle efficiently. 

Frontend frameworks will be used to develop the user interface and user experience of KinetiQ Slides. React will be used to create the components of the system, while Konva will be used to render the components that are interactive in nature. Greenshock Animation Platform and Anime.js will be used to create the presentation animation library. Zustand will be used to control component and object state management, which will be important in serialization of the presentation file that is to be 

created. Lucide-React will be used as the main icon library not only for the user interface of the software, but also serve as an icon pack for the software itself. Dnd-kit will be used as the main drag-and-drop platform for software’s workspace module and interactive module. All of these frameworks will be backed with Tauri, a cross-platform framework that allows the usage of Foundational Web Stack, mainly HTML, CSS, and other JSrelated resources as the main codebase for developing applications. 

Build toolchains will be used to manage, test, and build the system for each major codebase revisions. Node.js, a JavaScript runtime library, will be used to manage framework installation, check versions, and the build process of the system in relation to Rust's build modules. Node Package Manager, also known as npm, will house all of the framework dependencies installed, to which as test builds will be executed. Vite, Tauri’s default frontend bundler, is automatically installed alongside React to manage the frontend bundles. Cargo, Rust’s official package manager, will manage installed modules, and is used in line with the building process of the system. 

Since the system will not be using a relational database platform commonly used in developing websites, KinetiQ Slides will instead serialize JavaScript Object Notation, also known as JSON, into a custom file format which will contain all of the information about the presentation file being made by the user. All of the information about the presentation, such as the metadata, object arrays, media objects, and the thumbnails will be compressed into a custom-named zip file for better access. In this way a database will be simulated, this time in the form of file system formatting and standardizing JSON content. 

To develop the software, Microsoft Visual Studio Code will be used as the base code editor to manage and modify Typescript and Rust codebase. Since the development is done in two operating systems, each command line interface will be used differently. 

Ubuntu’s Terminal will be used to host the runtime environment, system-level procedures, and live server during the development. As for the Windows 11, its Command Prompt will also serve the same purpose, this time additional tools such as Microsoft Visual Studio Build Tools will be used to compile Rust crates for the runtime environment. This same toolchain will be used as well to compile the entire finished codebase into an executable file. Changes in the codebase will be controlled and managed through Git CLI and Github website. In this way the researchers will be able to access the codebase, and using the build instruction guide, run the codebase in its testing form. In order for Tauri to render the codebase, it has to use the operating system’s native browser engine. In this case, for Windows, it will be using WebView2 by Microsoft Edge, and for Linux, it will be using the WebKitGTK library. 

# **System Testing** 

The researchers adopted ISO/IEC 25010 as the primary quality framework for evaluating the developed system. The standard defines software quality as the degree to which a system satisfies the stated and implied needs of its various stakeholders, encompassing characteristics such as functional suitability, performance efficiency, usability, reliability, compatibility, security, maintainability, and portability (ISO, 2011).

Given the nature of the developed system, a standalone, offline-first desktop application for creating and delivering interactive presentations, the testing procedures focused on the four most applicable quality characteristics: functional suitability, performance efficiency, reliability, and usability. The system does not utilize a traditional relational database management system (RDBMS); instead, it employs a structured file-based storage architecture using serialized JSON data and operating system file management. This distinction is important in understanding the scope and approach of the testing procedures described in this chapter. The testing procedures were conducted to verify the stability, correctness, responsiveness, and overall functionality of the system prior to deployment. The following testing methods were performed: integration testing, functional testing, non-functional testing (performance and reliability), and usability testing.

# **1. Integration Testing** 

Integration testing is a type of software testing in which the different units, modules, or components of a software application are tested as a combined entity, with the aim of exposing defects that arise when these components interact with each other (TechTarget, n.d.). Integration testing is conducted through the design and evaluation of test cases built around integration points, specific areas of the application where modules exchange data or trigger dependent behavior (IBM, n.d.). For this study, integration testing verified that the system's core modules, the editor, file system, rendering engine, template manager, animation module, interactive hook engine, and presentation runtime, communicate and operate correctly when combined. Because the system is a document-based desktop application, integration correctness is particularly critical: data must serialize accurately from the editor to the JSON document structure, and deserialize correctly back to the runtime during presentation mode. Any failure at an integration point risks file corruption, rendering errors, or loss of interactive functionality.

# **2. Functional Testing** 

Functional testing is a type of software testing that verifies whether the system behaves according to its specified functional requirements and meets its intended operational needs. It validates the system's features, capabilities, and component interactions — including inputs, outputs, data handling, and user-facing behavior across various scenarios and conditions (BrowserStack, 2025). For this study, functional testing was performed to verify that each major feature of the application — from presentation file creation to interactive element execution — operates correctly and consistently. Because the system is a document-editor and runtime environment, each functional test was also designed to detect specific categories of error: file system miscommunication, data structure issues, visual rendering bugs, and data integrity errors between the editor and the presentation engine. The researchers conducted test scenarios covering the full workflow of a user creating, editing, presenting, saving, and managing a presentation file, as well as verifying correct template behavior. 

# **3. Unit Testing** 

Unit testing analyzes the capabilities and runtime of a unit software conducted on different environments, with varying conditions such as hardware and software specifications. This also tests for the potential interface bugs and performance bottlenecks that can occur during intensive usage. This mode of testing will provide the developers insights and lists of issues that must be fixed immediately, or can be fixed later on if they are on lower priority. This is to ensure that the unit software is usable across set device specifications, and will not affect usability.

# **System Evaluation** 

System evaluation was conducted to evaluate system qualities beyond feature correctness, specifically, performance efficiency and reliability as defined under ISO/IEC 25010. These characteristics are especially relevant to the developed system, which is a desktop application that must deliver smooth, responsive rendering of slides, objects, animations, and interactive elements across different operating system environments.

# **1. Template Functional Evaluation** 

Template testing was conducted as a separate functional test to verify that the template system operates as intended. A key concern was ensuring that the placeholder template files, which serve as read-only master copies, remain unaffected when a user selects and edits a template. The system should always create a new editable copy upon template selection, leaving the original placeholder intact.

# **2. Performance Evaluation** 

Performance testing evaluated the responsiveness, rendering capability, and execution stability of the application across the supported operating systems: Windows 10, Windows 11, and macOS. The researchers observed application startup time, slide and file loading speed, animation rendering smoothness, and overall system responsiveness during actual usage. The goal was to determine whether the system performs effectively under normal operational conditions without perceptible lag, stuttering, or failure.

# **3. Reliability Evaluation** 

Reliability testing was conducted to assess the stability and safety of the system during continuous and repeated operation. Because the system manages a structured file-based document architecture, reliability is critical, repeated save/load cycles, persistent editing sessions, and multiple object modifications must not produce file corruption, data inconsistency, or application crashes. The researchers repeatedly performed major system functions to observe whether the application maintained stable operation throughout extended usage periods.

**4. Usability Evaluation** 

Usability Evaluation is a method used to assess how easily real users can navigate and interact with a digital product. It identifies pain points, measures task success, and evaluates the overall user experience (GeeksforGeeks, 2025). It is primarily concerned with the intuitiveness of the product's design and is conducted with users who have no prior exposure to the system, making it a critical step in validating end-product quality. For this study, the usability evaluation conducted was the primary user-centered evaluation method. The system was designed to be used by teachers and faculty members in educational settings, making usability a particularly critical quality characteristic. Selected faculty respondents were asked to use the software and evaluate their experience based on predefined criteria aligned with the usability characteristics defined under ISO/IEC 25010. It is important to note that the selected respondents served as evaluation participants during this pilot testing phase. The software itself is designed as a general-purpose educational desktop application and is not restricted to the evaluation respondents. The usability evaluation was conducted to gather structured feedback on the system's interface clarity, ease of use, and overall navigability as experienced by the target user group.

# **Evaluation Instrument** 

The respondents evaluated the system using a five-point Likert Scale. The Likert scale is a widely utilized rating instrument for measuring attitudes, perceptions, and opinions through a structured response format, consisting of statements accompanied by a symmetric range of response options that allow respondents to indicate their level of agreement or disagreement (Taufique et al., 2024). 

# **Scale of Means Interpretation** 

To interpret the computed weighted mean scores for each evaluation criterion, the following scale of means was used. This scale is widely adopted in IT and software engineering capstone studies for interpreting Likert-based evaluation data: 

# **Usability Evaluation Criteria** 

The evaluation criteria were derived from the usability characteristics defined under ISO/IEC 25010, adapted to reflect the specific nature of the developed system as a desktop presentation creation and delivery tool: 

# **Statistical Treatment of Data** 

The researchers applied descriptive statistical methods to analyse and interpret the data collected from usability evaluation and system testing. The statistical treatments used are consistent with approaches commonly adopted in software engineering and IT capstone research. 

# **Measures of Central Tendency** 

Measures of central tendency, specifically the mean, median, and mode, were used to summarize and describe the distribution of usability evaluation responses collected from the respondents. These measures provide an overall picture of how respondents rated each evaluation criterion. 

# **Weighted Mean** 

The weighted mean was the primary statistical tool used to compute the overall evaluation score for each usability criterion. The weighted mean accounts for the frequency of each response scale value, making it appropriate for Likert-scale data where response frequencies vary across scale points (Statistics How To, n.d.). The formula used is: 

WM = Σ(f × x) / N <br>

Where: <br>
WM = Weighted Mean <br>
f = Frequency of responses for each scale value <br>
x = Scale value (1 to 5) <br>
N = Total number of respondents <br>

# **Success Rate Formula** 

The success rate formula was used to determine the overall percentage of test cases that were successfully executed and passed during functional and integration testing. This provides a quantitative measure of the system's functional completeness: 

Success Rate (%) = (Number of Passed Test Cases / Total Number of Test Cases) × 100 

# **Response Time Formula** 

The average response time formula was applied to evaluate the system's responsiveness during the execution of key operations, such as file loading, save operations, and animation rendering. This supports the assessment of the system's performance efficiency characteristic under ISO/IEC 25010: 

# Average Response Time = Σt / n 
# Where: 
t = Recorded execution time for each operation <br> 
n = Total number of recorded operations 