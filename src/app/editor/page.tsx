'use client';

import { RefObject, useEffect, useRef, useState } from 'react';
import { Badge, Box, Button as ChakraButton, Flex, Text, VStack } from '@chakra-ui/react';
import { BookOpen, FileText, Menu, Plus } from 'lucide-react';
import { ColorModeButton, useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { useAlert } from '@/components/ui/alert';
import { observer } from 'mobx-react-lite';
import { useBookStore } from '@/stores';

// Import our new components
import {
  BookItem,
  ChapterItem,
  ConfirmationDialog,
  EditorContent,
  Header,
  Sidebar,
} from '@/components/common';
import { Book, Chapter } from '@/models';

const EditorPage = observer(() => {
  const bookStore = useBookStore();
  const { books, currentBook, currentChapter } = bookStore;

  const { colors, elementStyles, animations } = useThemeValues();
  const { colorMode } = useColorMode();
  const { showAlert } = useAlert();

  const [expandedBooks, setExpandedBooks] = useState<Record<string, boolean>>({});

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isDeleteBookDialogOpen, setIsDeleteBookDialogOpen] = useState(false);
  const [isDeleteChapterDialogOpen, setIsDeleteChapterDialogOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [chapterToDelete, setChapterToDelete] = useState<Chapter | null>(null);

  const cancelRef = useRef<HTMLButtonElement>(null);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const confirmDeleteChapter = (chapter: Chapter) => {
    setChapterToDelete(chapter);
    setIsDeleteChapterDialogOpen(true);
  };

  const handleDeleteChapter = () => {
    if (!chapterToDelete) return;

    bookStore.deleteChapter(chapterToDelete.id);

    showToast('Success!', 'Chapter deleted successfully', 'success');
    setIsDeleteChapterDialogOpen(false);
  };

  const createNewChapter = (bookId: string) => {
    if (currentBook?.id !== bookId) {
      bookStore.selectBook(bookId);
    }

    bookStore.addChapter(
      `Chapter ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`
    );

    showToast('Success!', 'Chapter created successfully', 'success');
    closeSidebarOnMobile();
  };

  // Update book title
  const updateBookTitle = (title: string) => {
    bookStore.updateBookTitle(title);
  };

  // Update chapter title
  const updateChapterTitle = (title: string) => {
    if (!currentChapter) return;
    bookStore.updateChapterTitle(currentChapter.id, title);
  };

  // Update chapter content
  const updateChapterContent = (content: string) => {
    if (!currentChapter) return;
    bookStore.updateChapterContent(currentChapter.id, content);
  };

  // Load books from localStorage on component mount
  useEffect(() => {
    bookStore.initialize();
  }, []);

  // Create a new book
  const createNewBook = () => {
    const newBook = bookStore.createBook('Untitled Book');
    bookStore.addChapter('Chapter 1');

    showToast('Success!', 'Book created successfully', 'success');
    closeSidebarOnMobile();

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

  const showToast = (
    title: string,
    message: string,
    type: 'success' | 'error' | 'info' = 'info'
  ) => {
    showAlert(message, type, title);
  };

  const switchBook = (bookId: string) => {
    bookStore.selectBook(bookId);
    closeSidebarOnMobile();
  };

  const switchChapter = (chapterId: string) => {
    if (!currentBook) return;
    bookStore.selectChapter(chapterId);
    closeSidebarOnMobile();
  };

  const confirmDeleteBook = (book: Book) => {
    setBookToDelete(book);
    setIsDeleteBookDialogOpen(true);
  };

  const handleDeleteBook = () => {
    if (!bookToDelete) return;

    bookStore.deleteBook(bookToDelete.id);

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

      <Sidebar isOpen={isSidebarOpen} onClose={toggleSidebar} h="100vh">
        <Header variant="compact" mb={8} mt={{ base: 10, md: 0 }} layout="split" />

        <VStack align="stretch" gap={6} h="calc(100% - 70px)">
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
                      title="Add Chapter"
                    >
                      <Plus size={12} />
                      <FileText size={12} />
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

      {/* Main content area with editor - simplified props */}
      <EditorContent h="100vh" />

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
});

export default EditorPage;
