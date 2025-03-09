"use client";

import {useEffect, useState, useRef} from 'react';
import {Badge, Box, Button, Flex, Heading, Input, Text, Textarea, VStack, Dialog, Portal} from '@chakra-ui/react';
import Link from 'next/link';
import {v4 as uuidv4} from 'uuid';
import {BookMarked, BookOpen, FileText, PenLine, Plus, ChevronRight, Trash2, AlertTriangle, Menu, X} from 'lucide-react';
import {useThemeValues, useColorMode} from '@/components/ui/color-mode';
import {toaster} from '@/components/ui/toaster';
import {ColorModeButton} from '@/components/ui/color-mode';

// Types
interface Chapter {
  id: string;
  title: string;
  content: string;
}

interface Book {
  id: string;
  title: string;
  chapters: Chapter[];
}

export default function EditorPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [currentBook, setCurrentBook] = useState<Book | null>(null);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const { colors, elementStyles, animations } = useThemeValues();
  const { colorMode } = useColorMode();
  
  // Add a new state for tracking expanded books
  const [expandedBooks, setExpandedBooks] = useState<Record<string, boolean>>({});
  
  // Add state for mobile sidebar
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // State for delete dialogs
  const [isDeleteBookDialogOpen, setIsDeleteBookDialogOpen] = useState(false);
  const [isDeleteChapterDialogOpen, setIsDeleteChapterDialogOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [chapterToDelete, setChapterToDelete] = useState<Chapter | null>(null);
  const cancelRef = useRef(null);
  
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
      chapters: [{
        id: uuidv4(),
        title: 'Chapter 1',
        content: ''
      }]
    };
    
    setBooks([...books, newBook]);
    setCurrentBook(newBook);
    setCurrentChapter(newBook.chapters[0]);
    
    showToast('Book created successfully', 'success');
    closeSidebarOnMobile();
  };

  // Toast notification function
  const showToast = (message: string, type: 'info' | 'warning' | 'success' | 'error' = 'info') => {
    let description = '';
    
    // Add helpful descriptions based on the message context
    if (message.includes('Book created')) {
      description = 'Your new book has been created. Start adding content!';
    } else if (message.includes('Chapter created')) {
      description = 'New chapter added. Your book is growing!';
    } else if (message.includes('Book deleted')) {
      description = 'Your book has been deleted.';
    } else if (message.includes('Chapter deleted')) {
      description = 'Your chapter has been deleted.';
    } else if (message.includes('title')) {
      description = 'Your changes have been saved.';
    } else if (message.includes('content')) {
      description = 'Your content has been saved automatically.';
    }
    
    // Calculate duration based on content length (longer messages stay longer)
    const baseTime = 3000; // Base 3 seconds
    const extraTime = description ? Math.min(description.length * 20, 3000) : 0; // Up to 3 extra seconds for long descriptions
    const duration = baseTime + extraTime;
    
    toaster.create({
      title: message,
      description: description,
      type: type,
      duration: duration,
    });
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

  // Create a new chapter
  const createNewChapter = () => {
    if (!currentBook) return;
    
    const newChapter: Chapter = {
      id: uuidv4(),
      title: `Chapter ${currentBook.chapters.length + 1}`,
      content: ''
    };
    
    const updatedBook = {
      ...currentBook,
      chapters: [...currentBook.chapters, newChapter]
    };
    
    const updatedBooks = books.map(book => 
      book.id === currentBook.id ? updatedBook : book
    );
    
    setBooks(updatedBooks);
    setCurrentBook(updatedBook);
    setCurrentChapter(newChapter);
    
    showToast('Chapter created successfully', 'success');
  };

  // Update chapter title
  const updateChapterTitle = (title: string) => {
    if (!currentBook || !currentChapter) return;
    
    const updatedChapters = currentBook.chapters.map(chapter => 
      chapter.id === currentChapter.id ? { ...chapter, title } : chapter
    );
    
    const updatedBook = {
      ...currentBook,
      chapters: updatedChapters
    };
    
    const updatedBooks = books.map(book => 
      book.id === currentBook.id ? updatedBook : book
    );
    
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
      chapters: updatedChapters
    };
    
    const updatedBooks = books.map(book => 
      book.id === currentBook.id ? updatedBook : book
    );
    
    setBooks(updatedBooks);
    setCurrentBook(updatedBook);
    setCurrentChapter({ ...currentChapter, content });
  };

  // Modify the switchChapter function to close sidebar on mobile
  const switchChapter = (chapterId: string) => {
    if (!currentBook) return;
    
    const chapter = currentBook.chapters.find(ch => ch.id === chapterId);
    if (chapter) {
      setCurrentChapter(chapter);
    }
    closeSidebarOnMobile();
  };

  // Modify the switchBook function to close sidebar on mobile
  const switchBook = (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    if (book) {
      setCurrentBook(book);
      
      // Set the first chapter as current if available
      if (book.chapters.length > 0) {
        setCurrentChapter(book.chapters[0]);
      } else {
        setCurrentChapter(null);
      }

      // Expand the selected book and collapse all others
      const newExpandedState: Record<string, boolean> = {};
      books.forEach(b => {
        newExpandedState[b.id] = b.id === bookId;
      });
      setExpandedBooks(newExpandedState);
    }
  };

  // Toggle function for expanding/collapsing books
  const toggleBookExpand = (bookId: string) => {
    // If the book is already expanded, just collapse it
    // If it's collapsed, expand it and collapse all others
    const isCurrentlyExpanded = expandedBooks[bookId];
    
    if (isCurrentlyExpanded) {
      // Just collapse this book
      setExpandedBooks({
        ...expandedBooks,
        [bookId]: false
      });
    } else {
      // Expand this book and collapse all others
      const newExpandedState: Record<string, boolean> = {};
      books.forEach(b => {
        newExpandedState[b.id] = b.id === bookId;
      });
      setExpandedBooks(newExpandedState);
      
      // Also switch to this book if it's not the current book
      if (currentBook?.id !== bookId) {
        switchBook(bookId);
      }
    }
  };

  // Open confirmation dialog for deleting a book
  const confirmDeleteBook = (book: Book) => {
    setBookToDelete(book);
    setIsDeleteBookDialogOpen(true);
  };

  // Delete a book
  const deleteBook = () => {
    if (!bookToDelete) return;
    
    const updatedBooks = books.filter(book => book.id !== bookToDelete.id);
    setBooks(updatedBooks);
    
    // If the deleted book was the current book, set a new current book if available
    if (currentBook && currentBook.id === bookToDelete.id) {
      if (updatedBooks.length > 0) {
        setCurrentBook(updatedBooks[0]);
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
    
    setIsDeleteBookDialogOpen(false);
    setBookToDelete(null);
    showToast('Book deleted successfully', 'success');
  };

  // Open confirmation dialog for deleting a chapter
  const confirmDeleteChapter = (chapter: Chapter) => {
    setChapterToDelete(chapter);
    setIsDeleteChapterDialogOpen(true);
  };

  // Delete a chapter
  const deleteChapter = () => {
    if (!chapterToDelete || !currentBook) return;
    
    const updatedChapters = currentBook.chapters.filter(
      chapter => chapter.id !== chapterToDelete.id
    );
    
    const updatedBook = {
      ...currentBook,
      chapters: updatedChapters
    };
    
    const updatedBooks = books.map(book => 
      book.id === currentBook.id ? updatedBook : book
    );
    
    setBooks(updatedBooks);
    setCurrentBook(updatedBook);
    
    // If the deleted chapter was the current chapter, set a new current chapter if available
    if (currentChapter && currentChapter.id === chapterToDelete.id) {
      if (updatedChapters.length > 0) {
        setCurrentChapter(updatedChapters[0]);
      } else {
        setCurrentChapter(null);
      }
    }
    
    setIsDeleteChapterDialogOpen(false);
    setChapterToDelete(null);
    showToast('Chapter deleted successfully', 'success');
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
        display={{ base: "flex", md: "none" }}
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

      {/* Sidebar - modified for responsive behavior */}
      <Box 
        w={{ base: "250px", lg: "280px" }}
        h="100%" 
        p={5} 
        borderRight="1px" 
        borderColor={colors.borderColor}
        bg={colors.sidebarBg}
        overflowY="auto"
        boxShadow={elementStyles.boxShadowLg}
        position={{ base: "fixed", md: "relative" }}
        left={{ base: isSidebarOpen ? "0" : "-100%", md: "0" }}
        zIndex="10"
        backgroundImage={elementStyles.sidebarGradient}
        transition="left 0.3s ease-in-out"
        _after={{
          content: '""',
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: '1px',
          bgGradient: 'linear(to-b, transparent, teal.500, transparent)',
          opacity: colorMode === 'dark' ? 0.3 : 0.15
        }}
      >
        {/* Sidebar close button - only on mobile */}
        <Box 
          display={{ base: "flex", md: "none" }}
          position="absolute"
          top="1rem"
          right="1rem"
          zIndex="11"
          onClick={toggleSidebar}
          p={2}
          borderRadius="md"
          cursor="pointer"
          transition="all 0.2s"
        >
          <X size={24} color={colorMode === 'dark' ? 'white' : 'black'} />
        </Box>
        
        {/* Sidebar header with title and theme toggle */}
        <Flex 
          justify="space-between" 
          align="center" 
          mb={8} 
          mt={{ base: 10, md: 0 }}
          flexDirection={{ base: "column", md: "row" }}
        >
          <Link href="/" passHref>
            <Flex align="center" gap={2} mb={{ base: 4, md: 0 }}>
              <Heading
                as="h1"
                fontWeight="extrabold"
                letterSpacing="tight"
                textShadow={colorMode === 'dark' ?
                  '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)' :
                  '0 0 25px rgba(100, 180, 255, 0.3)'}
                color={colorMode === 'dark' ?
                  'white' :
                  'rgba(30, 60, 110, 0.9)'}
                position="relative"
              >
                Wryterio
              </Heading>
            </Flex>
          </Link>
          <ColorModeButton 
            size="sm" 
            variant="outline"
            rounded="md"
            px={4}
            borderColor={colors.secondaryAccent}
            color={colors.secondaryAccent}
            _hover={{ 
              borderColor: colors.secondaryAccentHover,
              color: colors.secondaryAccentHover,
              bg: colorMode === 'dark' ? 'rgba(8, 145, 178, 0.1)' : 'rgba(8, 145, 178, 0.05)'
            }}
            transition="all 0.2s"
          />
        </Flex>

        <VStack align="stretch" gap={6}>
          <Button 
            size="md" 
            onClick={createNewBook}
            w="full"
            fontWeight="medium"
            py={4}
            borderRadius="md"
            borderWidth="2px"
            borderColor={colors.primaryButtonBorder}
            bg={colors.primaryButtonBg}
            color={colorMode === 'dark' ? "white" : "white"}
            _hover={{ 
              ...animations.buttonHover,
              boxShadow: elementStyles.buttonShadow,
              bg: colors.primaryButtonHoverBg,
              borderColor: colors.primaryButtonHoverBorder
            }}
            transition="all 0.2s"
            boxShadow={elementStyles.boxShadowLg}
            position="relative"
            overflow="hidden"
            _before={{
              content: '""',
              position: 'absolute',
              top: '0',
              left: '0',
              width: '100%',
              height: '100%',
              bgGradient: 'linear(to-r, transparent, rgba(255, 255, 255, 0.1), transparent)',
              transform: 'translateX(-100%)',
            }}
            _active={{
              ...animations.buttonActive,
              bg: colors.primaryButtonActiveBg,
            }}
          >
            <Box display="inline-flex" mr={2} alignItems="center">
              <BookOpen size={15} />
            </Box>
            <Text fontSize="sm" fontWeight="medium">New Book</Text>
          </Button>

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
                <Box flex="1" height="1px" bgGradient="linear(to-r, cyan.700, transparent)" ml={3} />
                <Badge 
                  bg={colorMode === 'dark' ? "rgba(8, 145, 178, 0.2)" : "rgba(79, 209, 197, 0.1)"} 
                  color={colorMode === 'dark' ? "cyan.200" : "teal.600"} 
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
                  <Box key={book.id}>
                    <Button
                      variant={currentBook?.id === book.id ? "solid" : "ghost"}
                      justifyContent="space-between"
                      onClick={() => {
                        switchBook(book.id);
                        if (!expandedBooks[book.id]) {
                          toggleBookExpand(book.id);
                        }
                      }}
                      role="group"
                      size="md"
                      py={{ base: 2, md: 3 }}
                      px={{ base: 2, md: 3 }}
                      width="100%"
                      borderRadius="md"
                      fontWeight={currentBook?.id === book.id ? "semibold" : "normal"}
                      bg={currentBook?.id === book.id ? colors.activeItemBg : 'transparent'}
                      color={currentBook?.id === book.id ? colors.headingColor : colors.textColor}
                      _hover={{ 
                        bg: currentBook?.id === book.id ? colors.activeItemHoverBg : colors.inactiveItemHoverBg,
                        transform: currentBook?.id === book.id ? 'none' : 'translateX(5px)',
                        transition: 'all 0.2s'
                      }}
                      transition="all 0.2s"
                      overflow="hidden"
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                      boxShadow={currentBook?.id === book.id ? 'inset 0 0 0 1px rgba(79, 209, 197, 0.3)' : 'none'}
                      position="relative"
                      pl={currentBook?.id === book.id ? 4 : 3}
                      className="book-item"
                    >
                      <Flex align="center" width="100%">
                        {currentBook?.id === book.id && (
                          <Box 
                            position="absolute" 
                            left="0" 
                            top="25%" 
                            height="50%" 
                            width="2px"
                            bgGradient={colors.activeIndicatorGradient}
                            borderRightRadius="full"
                          />
                        )}
                        <Box mr={2} display="inline-flex" alignItems="center" flexShrink={0}>
                          <BookMarked size={14} color="#63b3ed" />
                        </Box>
                        <Text 
                          maxWidth="130px" 
                          overflow="hidden" 
                          textOverflow="ellipsis" 
                          whiteSpace="nowrap"
                          fontSize="sm"
                        >
                          {book.title}
                        </Text>
                      </Flex>
                      <Flex>
                        {currentBook?.id === book.id && <Box 
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmDeleteBook(book);
                          }}
                          p={1}
                          borderRadius="md"
                          _hover={{
                            bg: colorMode === 'dark' ? 'rgba(255, 0, 0, 0.1)' : 'rgba(255, 0, 0, 0.05)',
                          }}
                          mr={1}
                          opacity="0.7"
                          _groupHover={{ opacity: 0.7 }}
                          transition="all 0.2s"
                          display="inline-flex"
                          alignItems="center"
                        >
                          <Trash2 size={14} color={colorMode === 'dark' ? '#f87171' : '#ef4444'} />
                        </Box>}
                        <Box 
                          transform={expandedBooks[book.id] ? 'rotate(90deg)' : 'rotate(0)'}
                          transition="transform 0.2s"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookExpand(book.id);
                          }}
                          ml={1}
                          flexShrink={0}
                          display="inline-flex"
                          alignItems="center"
                        >
                          <ChevronRight size={14} />
                        </Box>
                      </Flex>
                    </Button>
                    
                    {/* Nested chapters */}
                    {expandedBooks[book.id] && (
                      <VStack 
                        align="stretch" 
                        ml={{ base: 2, md: 6 }} 
                        mt={{ base: 0, md: 1 }}
                        gap={{ base: 0, md: 1 }}
                        transition="all 0.3s"
                      >
                        {book.chapters.map(chapter => (
                          <Button
                            key={chapter.id}
                            onClick={() => {
                              switchBook(book.id);
                              switchChapter(chapter.id);
                            }}
                            size="sm"
                            variant="ghost"
                            justifyContent="space-between"
                            borderRadius="md"
                            bg={currentChapter?.id === chapter.id && currentBook?.id === book.id
                              ? (colorMode === 'dark' ? 'rgba(20, 120, 130, 0.2)' : 'rgba(49, 151, 149, 0.1)') 
                              : 'transparent'
                            }
                            color={currentChapter?.id === chapter.id && currentBook?.id === book.id
                              ? (colorMode === 'dark' ? 'teal.200' : 'teal.600')
                              : (colorMode === 'dark' ? 'gray.300' : 'gray.600')
                            }
                            _hover={{
                              bg: currentChapter?.id === chapter.id && currentBook?.id === book.id
                                ? (colorMode === 'dark' ? 'rgba(20, 120, 130, 0.3)' : 'rgba(49, 151, 149, 0.15)')
                                : (colorMode === 'dark' ? 'rgba(45, 55, 72, 0.3)' : 'rgba(237, 242, 247, 0.8)')
                            }}
                            fontWeight={currentChapter?.id === chapter.id && currentBook?.id === book.id ? "medium" : "normal"}
                            py={{ base: 0, md: 1 }}
                            px={{ base: 0.5, md: 2 }}
                            position="relative"
                            overflow="hidden"
                            transition="all 0.2s"
                            textAlign="left"
                          >
                            <Flex align="center" width="100%">
                              {currentChapter?.id === chapter.id && currentBook?.id === book.id && (
                                <Box 
                                  position="absolute" 
                                  left="0" 
                                  top="25%" 
                                  height="50%" 
                                  width="2px" 
                                  bgGradient={colors.activeIndicatorGradient}
                                  borderRightRadius="full"
                                />
                              )}
                              <Box display="inline-flex" mr={{ base: 1, md: 1.5 }} alignItems="center" flexShrink={0}>
                                <FileText 
                                  size={12} 
                                  color={currentChapter?.id === chapter.id && currentBook?.id === book.id
                                    ? (colorMode === 'dark' ? '#4FD1C5' : '#2c7a7b') 
                                    : (colorMode === 'dark' ? 'gray.400' : 'gray.500')
                                  } 
                                />
                              </Box>
                              <Text maxWidth="140px" fontSize="xs" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                                {chapter.title}
                              </Text>
                            </Flex>
                            <Box 
                              onClick={(e) => {
                                e.stopPropagation();
                                confirmDeleteChapter(chapter);
                              }}
                              p={1}
                              borderRadius="md"
                              _hover={{
                                bg: colorMode === 'dark' ? 'rgba(255, 0, 0, 0.1)' : 'rgba(255, 0, 0, 0.05)',
                              }}
                              opacity={0.7}
                              transition="all 0.2s"
                              display="inline-flex"
                              alignItems="center"
                            >
                              <Trash2 size={10} color={colorMode === 'dark' ? '#f87171' : '#ef4444'} />
                            </Box>
                          </Button>
                        ))}
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => {
                            switchBook(book.id);
                            createNewChapter();
                          }}
                          justifyContent="flex-start"
                          px={2}
                          py={0.5}
                          mt={0.5}
                          borderRadius="md"
                          height="20px"
                          minHeight="20px"
                          opacity={0.8}
                          color={colorMode === 'dark' ? 'gray.400' : 'gray.600'}
                          _hover={{
                            bg: colorMode === 'dark' ? 'rgba(45, 55, 72, 0.3)' : 'rgba(237, 242, 247, 0.8)',
                            opacity: 1
                          }}
                          fontWeight="normal"
                        >
                          <Flex align="center" fontSize="xs">
                            <Plus size={10} style={{marginRight: '4px'}} />
                            <Text>Add Chapter</Text>
                          </Flex>
                        </Button>
                      </VStack>
                    )}
                  </Box>
                ))}
              </VStack>
            </>
          )}
        </VStack>
      </Box>

      {/* Overlay for mobile - closes sidebar when clicking outside */}
      {isSidebarOpen && (
        <Box 
          display={{ base: "block", md: "none" }}
          position="fixed"
          top="0"
          left="0"
          right="0"
          bottom="0"
          bg="blackAlpha.600"
          zIndex="9"
          onClick={toggleSidebar}
        />
      )}

      {/* Main content - adjust padding for mobile */}
      <Flex 
        flex={1} 
        direction="column" 
        overflow="hidden" 
        bg={colors.contentBgColor} 
        position="relative" 
        zIndex="5"
        pt={{ base: "4.5rem", md: 0 }}
      >
        {currentBook ? (
          <>
            {/* Book header with title and new chapter button */}
            <Flex 
              px={{ base: 3, md: 6 }}
              py={{ base: 2, md: 4 }}
              justify="space-between" 
              align="center" 
              borderBottom="1px" 
              borderColor={colors.borderColor}
              bg={colors.headerBg}
              position="relative"
              mt={{ base: 2, md: 0 }}
            >
              <Box position="relative" width="400px">
                <Flex align="center" gap={0}>
                  <Box 
                    display="inline-flex" 
                    alignItems="center"
                    p={2}
                  >
                    <BookOpen size={18} color={colors.iconColor} />
                  </Box>
                  <Input 
                    value={currentBook.title}
                    onChange={(e) => updateBookTitle(e.target.value)}
                    fontWeight="bold"
                    fontSize="lg"
                    placeholder="Book title"
                    bg={colors.inputBg}
                    p={{ base: 1.5, md: 2.5 }}
                    pl={{ base: 2, md: 3 }}
                    border="1px"
                    borderColor={colors.inputBorderColor}
                    _hover={{ bg: colors.textareaHoverBg }}
                    _focus={{ 
                      boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)', 
                      bg: colors.textareaHoverBg,
                      borderColor: colors.inputFocusBorderColor
                    }}
                    borderRadius="md"
                    color={colors.headingColor}
                  />
                </Flex>
                <Box 
                  position="absolute" 
                  bottom="-6px" 
                  left="28px" 
                  width="40px" 
                  height="2px" 
                  bgGradient={colors.accentGradient}
                  borderRadius="full"
                />
              </Box>
              
              <Button
                size="sm"
                colorScheme="teal"
                borderRadius="md"
                bg={colors.primaryButtonBg}
                color="white"
                _hover={{
                  bg: colors.primaryButtonHoverBg,
                }}
                onClick={createNewChapter}
                py={1.5}
                px={3}
                fontWeight="medium"
                boxShadow={elementStyles.boxShadowSm}
                height="auto"
              >
                <Box display="inline-flex" mr={1.5} alignItems="center">
                  <Plus size={14} />
                </Box>
                <Text fontSize="sm">New Chapter</Text>
              </Button>
            </Flex>

            {/* Content editor */}
            <Flex direction="column" overflow="auto" p={{ base: 0, md: 2 }} flex={1}>
              {currentChapter ? (
                <Flex direction="column" flex={1} overflow="hidden" position="relative">
                  <Box 
                    p={{ base: 2, md: 5 }}
                    borderBottom="1px" 
                    borderColor={colors.borderColor}
                    borderRadius="sm"
                    bg={colors.subHeaderBg}
                    position="relative"
                    zIndex="3"
                  >
                    <Flex align="center" gap={0}>
                      <Box 
                        display="inline-flex" 
                        alignItems="center"
                        p={{ base: 1, md: 2 }}
                      >
                        <PenLine size={18} color={colors.iconColor} />
                      </Box>
                      <Input 
                        value={currentChapter.title}
                        onChange={(e) => updateChapterTitle(e.target.value)}
                        placeholder="Chapter title"
                        fontWeight="semibold"
                        fontSize="md"
                        w="full"
                        maxWidth="500px"
                        p={{ base: 1, md: 2.5 }}
                        pl={{ base: 1.5, md: 3 }}
                        border="1px"
                        borderColor={colors.inputBorderColor}
                        _hover={{ bg: colors.textareaHoverBg }}
                        _focus={{ 
                          boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)', 
                          bg: colors.textareaHoverBg,
                          borderColor: colors.inputFocusBorderColor
                        }}
                        borderRadius="md"
                        color={colors.headingColor}
                      />
                    </Flex>
                  </Box>
                  
                  <Box 
                    flex={1} 
                    overflowY="auto" 
                    p={0} 
                    bg={colors.editorBgColor}
                    position="relative"
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    backgroundImage={elementStyles.editorGradient}
                  >
                    <Box 
                      maxW="800px"
                      w="100%" 
                      h="100%"
                      mx="auto" 
                      position="relative"
                      display="flex"
                      flexDirection="column"
                      pt={8}
                      pb={10}
                      px={4}
                    >
                      <Box
                        bg={colorMode === 'dark' ? "rgba(15, 23, 30, 0.7)" : "rgba(255, 255, 255, 0.9)"}
                        borderWidth="1px"
                        borderColor={colors.inputBorderColor}
                        borderRadius="md"
                        h="calc(100% - 20px)"
                        position="relative"
                        boxShadow={elementStyles.editorShadow}
                        overflow="hidden"
                        display="flex"
                        flexDirection="column"
                        _before={{
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '8px',
                          bgGradient: colorMode === 'dark' 
                            ? 'linear(to-r, rgba(45, 55, 72, 0.3), rgba(45, 55, 72, 0.2), rgba(45, 55, 72, 0.3))' 
                            : 'linear(to-r, rgba(226, 232, 240, 0.5), rgba(203, 213, 224, 0.3), rgba(226, 232, 240, 0.5))'
                        }}
                      >
                        <Textarea
                          value={currentChapter.content}
                          onChange={(e) => updateChapterContent(e.target.value)}
                          placeholder="Start writing your chapter here..."
                          size="lg"
                          resize="none"
                          border="none"
                          h="100%"
                          fontSize="md"
                          lineHeight="1.6rem"
                          p={8}
                          _focus={{ boxShadow: 'none' }}
                          bg="transparent"
                          borderRadius="md"
                          color={colorMode === 'dark' ? colors.textColor : 'gray.800'}
                          fontFamily="Georgia, serif"
                          letterSpacing="0.01em"
                          className="editor-textarea"
                          background={colorMode === 'dark' 
                            ? 'linear-gradient(transparent 98%, rgba(255, 255, 255, 0.08) 100%)'
                            : 'linear-gradient(transparent 98%, rgba(0, 0, 0, 0.05) 100%)'}
                          _placeholder={{ 
                            color: colorMode === 'dark' ? 'gray.500' : 'gray.400'
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                </Flex>
              ) : (
                <Flex 
                  justify="center" 
                  align="center" 
                  flex={1} 
                  bg={colors.editorBgColor} 
                  color={colors.textColor}
                  backgroundImage={elementStyles.editorGradient}
                >
                  <Box textAlign="center" maxW="500px" p={10}>
                    <Box 
                      borderWidth="1px" 
                      borderColor={colors.inputBorderColor} 
                      borderRadius="full" 
                      width="80px" 
                      height="80px" 
                      display="flex" 
                      alignItems="center" 
                      justifyContent="center"
                      mx="auto"
                      mb={6}
                      bgGradient="radial(rgba(45, 55, 72, 0.3), transparent 70%)"
                    >
                      <Plus size={28} color={colors.iconColor} />
                    </Box>
                    <Text fontSize="lg" mb={2}>No chapter selected.</Text>
                    <Text fontSize="md" color={colors.mutedTextColor} mb={6}>Create a new chapter to get started with your writing.</Text>
                    <Button
                      onClick={createNewChapter}
                      size="sm"
                      colorScheme="teal"
                      variant="outline"
                      borderRadius="full"
                      px={6}
                      fontWeight="medium"
                      color={colorMode === 'dark' ? "teal.200" : "teal.600"}
                      borderColor={colorMode === 'dark' ? "teal.400" : "teal.500"}
                      _hover={{
                        bg: colorMode === 'dark' ? "rgba(45, 212, 191, 0.1)" : "rgba(45, 212, 191, 0.08)",
                        borderColor: colorMode === 'dark' ? "teal.300" : "teal.400"
                      }}
                    >
                      <Box display="inline-flex" mr={2} alignItems="center">
                        <FileText size={14} />
                      </Box>
                      Add Chapter
                    </Button>
                  </Box>
                </Flex>
              )}
            </Flex>
          </>
        ) : (
          <Flex 
            justify="center" 
            align="center" 
            flex={1} 
            direction="column" 
            gap={8}
            bg={colors.contentBgColor}
            p={10}
            backgroundImage={elementStyles.editorGradient}
          >
            <Box 
              position="relative" 
              mb={4}
            >
              <Box 
                position="absolute" 
                width="150px" 
                height="150px" 
                top="-40px" 
                left="-30px" 
                bgGradient="radial(teal.900, transparent 70%)" 
                opacity="0.4" 
                filter="blur(30px)" 
                zIndex="1"
              />
              <Heading 
                size="xl" 
                mb={2}
                bgGradient={colors.titleGradient}
                bgClip="text"
                fontWeight="extrabold"
                position="relative"
                zIndex="2"
              >
                Welcome to Wryterio
              </Heading>
            </Box>
            <Text fontSize="lg" mb={6} maxW="600px" textAlign="center" color={colors.mutedTextColor}>
              Create a new book to get started with your writing journey. Your work will be saved automatically in your browser.
            </Text>
            <Button 
              size="lg"
              onClick={createNewBook}
              px={10}
              py={7}
              fontSize="md"
              fontWeight="medium"
              borderRadius="md"
              borderWidth="2px"
              borderColor={colors.primaryButtonBorder}
              bg={colors.primaryButtonBg}
              color={colors.headingColor}
              _hover={{ 
                ...animations.buttonHover,
                boxShadow: elementStyles.buttonShadow,
                bg: colors.primaryButtonHoverBg,
                borderColor: colors.primaryButtonHoverBorder
              }}
              transition="all 0.2s"
              boxShadow={elementStyles.boxShadowLg}
              position="relative"
              overflow="hidden"
              _before={{
                content: '""',
                position: 'absolute',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                bgGradient: 'linear(to-r, transparent, rgba(255, 255, 255, 0.1), transparent)',
                transform: 'translateX(-100%)',
              }}
              _active={{
                ...animations.buttonActive,
                bg: colors.primaryButtonActiveBg,
              }}
            >
              <Box display="inline-flex" mr={2} alignItems="center">
                <BookOpen size={18} />
              </Box>
              Create Your First Book
            </Button>
          </Flex>
        )}
      </Flex>

      {/* Delete Book Confirmation Dialog */}
      <Dialog.Root open={isDeleteBookDialogOpen} onOpenChange={(e) => setIsDeleteBookDialogOpen(e.open)}>
        <Portal>
          <Dialog.Backdrop 
            bg="blackAlpha.600"
            backdropFilter="blur(4px)"
            transition="all 0.2s ease-in-out"
          />
          <Dialog.Positioner>
            <Box pt="10vh">
              <Dialog.Content
                bg={colors.contentBgColor}
                borderColor={colors.borderColor}
                borderWidth="1px"
                borderRadius="lg"
                boxShadow={elementStyles.boxShadowXl}
                p={0}
                maxW="420px"
                overflow="hidden"
                animation="dialogIn 0.2s ease-out"
                style={{
                  animationName: 'dialogIn',
                  animationDuration: '0.2s',
                  animationTimingFunction: 'ease-out'
                }}
              >
                <Box 
                  bg={colorMode === 'dark' ? 'red.900' : 'red.50'} 
                  p={4}
                  borderBottomWidth="1px"
                  borderBottomColor={colorMode === 'dark' ? 'red.800' : 'red.100'}
                >
                  <Flex align="center" gap={3}>
                    <Box
                      bg={colorMode === 'dark' ? 'red.500' : 'red.500'}
                      p={2}
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <AlertTriangle size={18} color={colorMode === 'dark' ? 'white' : 'white'} />
                    </Box>
                    <Dialog.Title
                      fontWeight="bold"
                      fontSize="xl"
                      color={colorMode === 'dark' ? 'white' : 'red.700'}
                    >
                      Delete Book
                    </Dialog.Title>
                  </Flex>
                </Box>
                
                <Box px={6} py={5}>
                  <Dialog.Body p={0} mb={5}>
                    <Text fontWeight="medium" fontSize="md">
                      Are you sure you want to delete &quot;{bookToDelete?.title}&quot;? This action cannot be undone.
                    </Text>
                    <Text mt={3} fontSize="sm" color={colors.mutedTextColor}>
                      All chapters within this book will be permanently deleted.
                    </Text>
                  </Dialog.Body>
                  
                  <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end">
                    <Dialog.CloseTrigger asChild>
                      <Button 
                        variant="ghost"
                        size="sm"
                        ref={cancelRef}
                        color="white"
                        aria-label="Close"
                        minW="auto"
                        h="auto"
                        p={1}
                        _hover={{
                          bg: 'transparent',
                          color: 'white',
                          opacity: 0.8,
                        }}
                        position="absolute"
                        top="12px"
                        right="12px"
                      >
                        <Box as="span" fontSize="2xl" fontWeight="bold">×</Box>
                      </Button>
                    </Dialog.CloseTrigger>
                    <Button 
                      colorScheme="red"
                      size="md"
                      onClick={deleteBook}
                      _hover={{
                        bg: colorMode === 'dark' ? 'red.500' : 'red.400',
                      }}
                      _active={{
                        bg: colorMode === 'dark' ? 'red.600' : 'red.500',
                      }}
                      fontWeight="medium"
                      transition="all 0.2s"
                      px={5}
                      py={2.5}
                      borderRadius="md"
                      boxShadow={colorMode === 'dark' ? 
                        '0 2px 10px rgba(254, 178, 178, 0.15)' : 
                        '0 2px 10px rgba(254, 178, 178, 0.2)'}
                      bg={colorMode === 'dark' ? 'red.600' : 'red.500'}
                      border="none"
                    >
                      <Flex align="center" gap={2}>
                        <Text as="span" color="white">Delete</Text>
                        <Trash2 size={16} color="white" />
                      </Flex>
                    </Button>
                  </Dialog.Footer>
                </Box>
              </Dialog.Content>
            </Box>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* Delete Chapter Confirmation Dialog */}
      <Dialog.Root open={isDeleteChapterDialogOpen} onOpenChange={(e) => setIsDeleteChapterDialogOpen(e.open)}>
        <Portal>
          <Dialog.Backdrop 
            bg="blackAlpha.600"
            backdropFilter="blur(4px)"
          />
          <Dialog.Positioner>
            <Dialog.Content
              bg={colors.contentBgColor}
              borderColor={colors.borderColor}
              borderWidth="1px"
              borderRadius="md"
              boxShadow={elementStyles.boxShadowXl}
              p={6}
              maxW="420px"
            >
              <Dialog.Header>
                <Dialog.Title
                  fontWeight="bold"
                  fontSize="xl"
                  color={colors.headingColor}
                >
                  Delete Chapter
                </Dialog.Title>
              </Dialog.Header>
              <Dialog.Body py={4}>
                <Text>
                  Are you sure you want to delete &quot;{chapterToDelete?.title}&quot;? This action cannot be undone.
                </Text>
                <Text mt={2} fontSize="sm" color={colors.mutedTextColor}>
                  All content within this chapter will be permanently deleted.
                </Text>
              </Dialog.Body>
              <Dialog.Footer gap={3}>
                <Dialog.CloseTrigger asChild>
                  <Button 
                    variant="outline"
                    size="md"
                    ref={cancelRef}
                    color={colors.textColor}
                    borderColor={colors.borderColor}
                    _hover={{
                      bg: colorMode === 'dark' ? 'rgba(45, 55, 72, 0.3)' : 'rgba(237, 242, 247, 0.8)',
                    }}
                  >
                    Cancel
                  </Button>
                </Dialog.CloseTrigger>
                <Button 
                  colorScheme="red"
                  size="md"
                  onClick={deleteChapter}
                  _hover={{
                    bg: colorMode === 'dark' ? 'red.600' : 'red.500',
                  }}
                >
                  Delete
                </Button>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Flex>
  );
} 
