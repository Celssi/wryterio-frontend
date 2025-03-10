'use client';

import { RefObject, useEffect, useRef, useState } from 'react';
import { Badge, Box, Button as ChakraButton, Flex, Text, VStack } from '@chakra-ui/react';
import { v4 as uuidv4 } from 'uuid';
import { BookOpen, Menu, Plus } from 'lucide-react';
import { ColorModeButton, useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { useAlert } from '@/components/ui/alert';

// Import our new components
import {
  Book,
  BookItem,
  Chapter,
  ChapterItem,
  ConfirmationDialog,
  EditorContent,
  Header,
  Sidebar,
} from '@/components/common';

export default function EditorPage() {
  // Type imports and state setup
  const [books, setBooks] = useState<Book[]>([]);
  const [currentBook, setCurrentBook] = useState<Book | null>(null);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const { colors, elementStyles, animations } = useThemeValues();
  const { colorMode } = useColorMode();
  const { showAlert } = useAlert();

  // State for tracking expanded books
  const [expandedBooks, setExpandedBooks] = useState<Record<string, boolean>>({});

  // State for mobile sidebar
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // State for delete dialogs
  const [isDeleteBookDialogOpen, setIsDeleteBookDialogOpen] = useState(false);
  const [isDeleteChapterDialogOpen, setIsDeleteChapterDialogOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [chapterToDelete, setChapterToDelete] = useState<Chapter | null>(null);

  // Create a mutable ref as HTMLButtonElement
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Toggle sidebar function
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Close sidebar on mobile when switching chapters only (for better UX)
  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // Function stubs for the updated component
  const confirmDeleteChapter = (chapter: Chapter) => {
    setChapterToDelete(chapter);
    setIsDeleteChapterDialogOpen(true);
  };

  const handleDeleteChapter = () => {
    if (!chapterToDelete || !currentBook) return;

    // Remove the chapter from the book
    const updatedChapters = currentBook.chapters.filter(c => c.id !== chapterToDelete.id);

    // Update the book with the filtered chapters
    const updatedBooks = books.map(book => {
      if (book.id === currentBook.id) {
        return {
          ...book,
          chapters: updatedChapters,
        };
      }
      return book;
    });

    setBooks(updatedBooks);

    // Update currentBook reference
    const updatedCurrentBook = {
      ...currentBook,
      chapters: updatedChapters,
    };
    setCurrentBook(updatedCurrentBook);

    // If the deleted chapter was the current one, switch to the first chapter
    if (currentChapter && currentChapter.id === chapterToDelete.id) {
      if (updatedChapters.length > 0) {
        setCurrentChapter(updatedChapters[0]);
      } else {
        setCurrentChapter(null);
      }
    }

    showToast('Success!', 'Chapter deleted successfully', 'success');
    setIsDeleteChapterDialogOpen(false);
  };

  const createNewChapter = (bookId: string) => {
    if (!currentBook) return;

    // Find the right book (in case we're adding to a non-current book)
    const targetBook = books.find(b => b.id === bookId) || currentBook;

    // Create a new chapter
    const newChapter: Chapter = {
      id: uuidv4(),
      title: `Chapter ${targetBook.chapters.length + 1}`,
      content: '',
    };

    // Add the chapter to the book
    const updatedBooks = books.map(book => {
      if (book.id === targetBook.id) {
        return {
          ...book,
          chapters: [...book.chapters, newChapter],
        };
      }
      return book;
    });

    setBooks(updatedBooks);

    // If updating the current book, also update currentBook reference
    if (targetBook.id === currentBook.id) {
      const updatedCurrentBook = {
        ...currentBook,
        chapters: [...currentBook.chapters, newChapter],
      };
      setCurrentBook(updatedCurrentBook);
      setCurrentChapter(newChapter);
    }

    showToast('Success!', 'Chapter created successfully', 'success');
  };

  // Update book title
  const updateBookTitle = (title: string) => {
    if (!currentBook) return;

    const updatedBooks = books.map(book =>
      book.id === currentBook.id ? { ...book, title } : book
    );

    setBooks(updatedBooks);
    setCurrentBook({ ...currentBook, title });
  };

  // Update chapter title
  const updateChapterTitle = (title: string) => {
    if (!currentBook || !currentChapter) return;

    const updatedChapters = currentBook.chapters.map(chapter =>
      chapter.id === currentChapter.id ? { ...chapter, title } : chapter
    );

    const updatedBook = {
      ...currentBook,
      chapters: updatedChapters,
    };

    const updatedBooks = books.map(book => (book.id === currentBook.id ? updatedBook : book));

    setBooks(updatedBooks);
    setCurrentBook(updatedBook);
    setCurrentChapter({ ...currentChapter, title });
  };

  // Update chapter content
  const updateChapterContent = (content: string) => {
    if (!currentBook || !currentChapter) return;

    const updatedChapters = currentBook.chapters.map(chapter =>
      chapter.id === currentChapter.id ? { ...chapter, content } : chapter
    );

    const updatedBook = {
      ...currentBook,
      chapters: updatedChapters,
    };

    const updatedBooks = books.map(book => (book.id === currentBook.id ? updatedBook : book));

    setBooks(updatedBooks);
    setCurrentBook(updatedBook);
    setCurrentChapter({ ...currentChapter, content });
  };

  // Load books from localStorage on component mount
  useEffect(() => {
    const savedBooks = localStorage.getItem('wryterio_books');
    if (savedBooks) {
      const parsedBooks = JSON.parse(savedBooks);
      setBooks(parsedBooks);

      // Set the first book as current if available
      if (parsedBooks.length > 0) {
        setCurrentBook(parsedBooks[0]);

        // Set the first chapter as current if available
        if (parsedBooks[0].chapters.length > 0) {
          setCurrentChapter(parsedBooks[0].chapters[0]);
        }
      }
    }
  }, []);

  // Save books to localStorage whenever they change
  useEffect(() => {
    if (books.length > 0) {
      localStorage.setItem('wryterio_books', JSON.stringify(books));
    }
  }, [books]);

  // Create a new book
  const createNewBook = () => {
    const newBook: Book = {
      id: uuidv4(),
      title: 'Untitled Book',
      chapters: [
        {
          id: uuidv4(),
          title: 'Chapter 1',
          content: '',
        },
      ],
    };

    setBooks([...books, newBook]);
    setCurrentBook(newBook);
    setCurrentChapter(newBook.chapters[0]);

    showToast('Success!', 'Book created successfully', 'success');
    closeSidebarOnMobile();

    // Auto-expand the new book
    setExpandedBooks(prev => ({
      ...prev,
      [newBook.id]: true,
    }));
  };

  // Toggle book expansion
  const toggleBookExpand = (bookId: string) => {
    setExpandedBooks(prev => ({
      ...prev,
      [bookId]: !prev[bookId],
    }));
  };

  // Show toast message
  const showToast = (
    title: string,
    message: string,
    type: 'success' | 'error' | 'info' = 'info'
  ) => {
    showAlert(message, type, title);
  };

  // Function to switch books
  const switchBook = (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    if (book) {
      setCurrentBook(book);

      // Set the first chapter of the book as current
      if (book.chapters.length > 0) {
        setCurrentChapter(book.chapters[0]);
      } else {
        setCurrentChapter(null);
      }
    }
  };

  // Function to switch chapters
  const switchChapter = (chapterId: string) => {
    if (!currentBook) return;

    const chapter = currentBook.chapters.find(c => c.id === chapterId);
    if (chapter) {
      setCurrentChapter(chapter);
      closeSidebarOnMobile();
    }
  };

  // Delete book functionality - Show dialog
  const confirmDeleteBook = (book: Book) => {
    setBookToDelete(book);
    setIsDeleteBookDialogOpen(true);
  };

  // Delete book - Handle confirmation
  const handleDeleteBook = () => {
    if (!bookToDelete) return;

    const updatedBooks = books.filter(b => b.id !== bookToDelete.id);
    setBooks(updatedBooks);

    // If the current book is deleted, set the first book as current
    if (currentBook && currentBook.id === bookToDelete.id) {
      if (updatedBooks.length > 0) {
        setCurrentBook(updatedBooks[0]);

        // Set the first chapter of the new current book as current
        if (updatedBooks[0].chapters.length > 0) {
          setCurrentChapter(updatedBooks[0].chapters[0]);
        } else {
          setCurrentChapter(null);
        }
      } else {
        setCurrentBook(null);
        setCurrentChapter(null);
      }
    }

    showToast('Success!', 'Book deleted successfully', 'success');
    setIsDeleteBookDialogOpen(false);
    setBookToDelete(null);
  };

  return (
    <Flex
      h="100vh"
      overflow="hidden"
      bg={colors.bgColor}
      position="relative"
      backgroundImage={elementStyles.backgroundGradient}
    >
      {/* Decorative elements */}
      <Box {...elementStyles.accentGlow} />
      <Box {...elementStyles.secondaryGlow} />

      {/* Mobile burger menu */}
      <Box
        display={{ base: 'flex', md: 'none' }}
        position="absolute"
        top="1rem"
        left="1rem"
        zIndex="20"
        onClick={toggleSidebar}
        p={2}
        borderRadius="md"
        cursor="pointer"
        transition="all 0.2s"
      >
        <Menu size={28} color={colorMode === 'dark' ? 'white' : 'black'} />
      </Box>

      {/* Sidebar - using our new Sidebar component */}
      <Sidebar isOpen={isSidebarOpen} onClose={toggleSidebar} h="100vh">
        {/* Sidebar header with title and theme toggle */}
        <Header variant="compact" mb={8} mt={{ base: 10, md: 0 }} layout="split" />

        <VStack align="stretch" gap={6} h="calc(100% - 70px)">
          {/* Use Chakra Button for consistency */}
          <ChakraButton
            onClick={createNewBook}
            w="full"
            py={4}
            fontWeight="medium"
            borderRadius="md"
            borderWidth="2px"
            borderColor={colors.primaryButtonBorder}
            bg={colors.primaryButtonBg}
            color={colorMode === 'dark' ? 'white' : 'white'}
            _hover={{
              transform: animations.buttonHover.transform,
              boxShadow: elementStyles.buttonShadow,
              bg: colors.primaryButtonHoverBg,
              borderColor: colors.primaryButtonHoverBorder,
            }}
            transition="all 0.2s"
            boxShadow={elementStyles.boxShadowLg}
          >
            <Flex align="center">
              <BookOpen size={15} style={{ marginRight: '8px' }} />
              <Text fontSize="sm" fontWeight="medium">
                New Book
              </Text>
            </Flex>
          </ChakraButton>

          {books.length > 0 && (
            <>
              <Flex align="center" mt={2}>
                <Text
                  fontWeight="bold"
                  fontSize="md"
                  color={colors.secondaryAccent}
                  letterSpacing="wide"
                  textTransform="uppercase"
                  flexShrink={0}
                >
                  Your Books
                </Text>
                <Box
                  flex="1"
                  height="1px"
                  bgGradient="linear(to-r, cyan.700, transparent)"
                  ml={3}
                />
                <Badge
                  bg={colorMode === 'dark' ? 'rgba(8, 145, 178, 0.2)' : 'rgba(79, 209, 197, 0.1)'}
                  color={colorMode === 'dark' ? 'cyan.200' : 'teal.600'}
                  fontSize="xs"
                  px={2}
                  py={1}
                  borderRadius="full"
                  letterSpacing="0.5px"
                >
                  {books.length}
                </Badge>
              </Flex>
              <VStack align="stretch" gap={2} mt={2}>
                {books.map(book => (
                  <BookItem
                    key={book.id}
                    id={book.id}
                    title={book.title}
                    isActive={currentBook?.id === book.id}
                    isExpanded={expandedBooks[book.id] || false}
                    onSelect={switchBook}
                    onToggleExpand={toggleBookExpand}
                    onDelete={() => confirmDeleteBook(book)}
                  >
                    {/* Render chapters as children */}
                    {book.chapters.map(chapter => (
                      <ChapterItem
                        key={chapter.id}
                        id={chapter.id}
                        title={chapter.title}
                        isActive={currentChapter?.id === chapter.id}
                        onSelect={switchChapter}
                        onDelete={
                          book.chapters.length > 1 ? () => confirmDeleteChapter(chapter) : undefined
                        }
                      />
                    ))}
                    {/* Add New Chapter button */}
                    <ChakraButton
                      variant="ghost"
                      size="sm"
                      mt={2}
                      py={2}
                      h="30px"
                      fontSize="xs"
                      width="full"
                      onClick={() => createNewChapter(book.id)}
                      fontWeight="normal"
                      color={colors.secondaryAccent}
                      _hover={{
                        bg:
                          colorMode === 'dark'
                            ? 'rgba(8, 145, 178, 0.1)'
                            : 'rgba(8, 145, 178, 0.05)',
                        color: colors.secondaryAccentHover,
                      }}
                    >
                      <Flex align="center">
                        <Plus size={12} style={{ marginRight: '4px' }} />
                        <Text>Add Chapter</Text>
                      </Flex>
                    </ChakraButton>
                  </BookItem>
                ))}
              </VStack>
            </>
          )}

          {/* This spacer pushes the color mode button to the bottom */}
          <Box flex="1" />

          {/* Color Mode Toggle Button */}
          <Box pb={4}>
            <ColorModeButton width="full" variant="outline" borderRadius="md" />
          </Box>
        </VStack>
      </Sidebar>

      {/* Main content area with editor */}
      <EditorContent
        currentBook={currentBook}
        currentChapter={currentChapter}
        onUpdateBookTitle={updateBookTitle}
        onUpdateChapterTitle={updateChapterTitle}
        onUpdateChapterContent={updateChapterContent}
        onCreateNewChapter={() => currentBook && createNewChapter(currentBook.id)}
        h="100vh"
      />

      {/* For TypeScript to be happy with the refs, we need to be explicit about types */}
      {isDeleteBookDialogOpen && (
        <ConfirmationDialog
          isOpen={true}
          onClose={() => setIsDeleteBookDialogOpen(false)}
          onConfirm={handleDeleteBook}
          title="Delete Book"
          message={`Are you sure you want to delete "${bookToDelete?.title}"? This action cannot be undone.`}
          additionalMessage="All chapters within this book will be permanently deleted."
          confirmButtonText="Delete"
          cancelRef={cancelRef as RefObject<HTMLButtonElement>}
          isDestructive={true}
        />
      )}

      {isDeleteChapterDialogOpen && (
        <ConfirmationDialog
          isOpen={true}
          onClose={() => setIsDeleteChapterDialogOpen(false)}
          onConfirm={handleDeleteChapter}
          title="Delete Chapter"
          message={
            <Text>
              Are you sure you want to delete <strong>{chapterToDelete?.title}</strong>? This action
              cannot be undone.
            </Text>
          }
          confirmButtonText="Delete Chapter"
          cancelRef={cancelRef as RefObject<HTMLButtonElement>}
          isDestructive={true}
        />
      )}
    </Flex>
  );
}
