'use client';

import {
  Badge,
  Box,
  Button as ChakraButton,
  Flex,
  Separator,
  Text,
  VStack,
} from '@chakra-ui/react';
import { BookOpen, FileText, Menu, Plus } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import React, { RefObject, useEffect, useRef } from 'react';

import { EditorContent } from '@/components/editor';
import { Header, Sidebar } from '@/components/layout';
import { BookItem, SortableChapterList } from '@/components/ui/cards';
import { LanguageSelector } from '@/components/ui/controls';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { ColorModeButton, useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Book, Chapter } from '@/models';
import { useBookStore, useEditorStateStore, useUIStateStore } from '@/stores';
import { bookOperationsService, dialogService } from '@/services';

const EditorPage = observer(() => {
  const bookStore = useBookStore();
  const editorStateStore = useEditorStateStore();
  const uiStateStore = useUIStateStore();
  const { books, currentBook, currentChapter } = bookStore;

  const { colors, elementStyles, animations } = useThemeValues();
  const { colorMode } = useColorMode();
  const { t } = useLocalization();

  // Use UI store for expanded books instead of local state
  const { expandedBookIds } = uiStateStore;

  // Use editor state for sidebar and fullscreen instead of local state
  const { isSidebarOpen, isFullscreen } = editorStateStore;

  // Use dialog service instead of local state
  const isDeleteBookDialogOpen = dialogService.isDialogOpen('deleteBook');
  const isDeleteChapterDialogOpen = dialogService.isDialogOpen('deleteChapter');
  const bookToDelete = dialogService.getDialogData<Book>('deleteBook');
  const chapterToDelete = dialogService.getDialogData<Chapter>('deleteChapter');

  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  const toggleSidebar = () => {
    editorStateStore.toggleSidebar();
  };

  const closeSidebarOnMobile = () => {
    editorStateStore.closeSidebarOnMobile();
  };

  const handleFullscreenChange = (fullscreenState: boolean) => {
    editorStateStore.setFullscreen(fullscreenState);
    if (fullscreenState) {
      editorStateStore.setSidebarOpen(false); // Close sidebar when entering fullscreen mode
    }
  };

  const confirmDeleteChapter = (chapter: Chapter) => {
    dialogService.openDialog('deleteChapter', chapter);
  };

  const handleDeleteChapter = () => {
    const chapter = dialogService.getDialogData<Chapter>('deleteChapter');
    if (!chapter) return;

    // Use BookOperationsService
    bookOperationsService.deleteChapterWithToast(chapter.id, t);
    dialogService.closeDialog('deleteChapter');
  };

  const createNewChapter = (bookId: string) => {
    if (currentBook?.id !== bookId) {
      bookStore.selectBook(bookId);
    }

    // Use BookOperationsService
    const chapterTitle = `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`;
    bookOperationsService.addChapterWithToast(chapterTitle, t);
    closeSidebarOnMobile();
  };

  // Load books from localStorage on component mount
  useEffect(() => {
    bookStore.initialize();

    // Set the current book to be expanded
    if (bookStore.currentBook) {
      const expandedState = Object.fromEntries(
        bookStore.books.map(book => [book.id, book.id === bookStore.currentBook?.id])
      );
      Object.entries(expandedState).forEach(([bookId, isExpanded]) => {
        uiStateStore.setBookExpanded(bookId, isExpanded);
      });
    }
  }, [bookStore, uiStateStore]); // Dependencies updated

  // Create a new book - use BookOperationsService
  const createNewBook = () => {
    bookOperationsService.createBookWithToast(
      t('editor.placeholders.bookTitle'),
      `${t('editor.newChapter')} 1`,
      t
    );
    closeSidebarOnMobile();

    // Set only the new book to be expanded - needs to happen after the book is created
    const newBook = bookStore.currentBook;
    if (newBook) {
      books.concat([newBook]).forEach(book => {
        uiStateStore.setBookExpanded(book.id, book.id === newBook.id);
      });
    }
  };

  // Toggle book expansion
  const toggleBookExpand = (bookId: string) => {
    // If the book is already expanded, collapse it
    // If not, collapse all others and expand this one
    const isCurrentlyExpanded = uiStateStore.isBookExpanded(bookId);

    if (isCurrentlyExpanded) {
      // If clicking on an expanded book, collapse it
      uiStateStore.setBookExpanded(bookId, false);
    } else {
      // Collapse all books and expand only the clicked one
      books.forEach(book => {
        uiStateStore.setBookExpanded(book.id, book.id === bookId);
      });
    }
  };

  const switchBook = (bookId: string) => {
    // Use BookOperationsService
    bookOperationsService.selectBook(bookId);

    // Always expand the selected book and collapse others
    books.forEach(book => {
      uiStateStore.setBookExpanded(book.id, book.id === bookId);
    });
  };

  const switchChapter = (chapterId: string) => {
    if (!currentBook) return;
    bookStore.selectChapter(chapterId);
    closeSidebarOnMobile();
  };

  const confirmDeleteBook = (book: Book) => {
    dialogService.openDialog('deleteBook', book);
  };

  const handleDeleteBook = () => {
    const book = dialogService.getDialogData<Book>('deleteBook');
    if (!book) return;

    // Use BookOperationsService
    bookOperationsService.deleteBookWithToast(book.id, t);
    dialogService.closeDialog('deleteBook');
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
        visibility={isFullscreen ? 'hidden' : 'visible'}
      >
        <Menu size={28} color={colorMode === 'dark' ? 'white' : 'black'} />
      </Box>

      {/* Conditionally render the sidebar based on fullscreen state */}
      {!isFullscreen && (
        <Sidebar isOpen={isSidebarOpen} onClose={toggleSidebar} h="100vh">
          {/* Settings buttons */}
          <Box pb={4} display="flex" flexDirection="row" gap={2} justifyContent="center">
            <LanguageSelector />
            <ColorModeButton variant="outline" borderRadius="md" />
          </Box>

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
                  {t('editor.newBook')}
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
                    {t('editor.yourBooks')}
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
                  {books.map((book, index) => (
                    <React.Fragment key={book.id}>
                      {index > 0 && (
                        <Separator
                          my={2}
                          borderColor={
                            colorMode === 'dark'
                              ? 'rgba(8, 145, 178, 0.2)'
                              : 'rgba(79, 209, 197, 0.3)'
                          }
                        />
                      )}
                      <BookItem
                        id={book.id}
                        title={book.title}
                        isActive={currentBook?.id === book.id}
                        isExpanded={expandedBookIds[book.id] || false}
                        onSelect={switchBook}
                        onToggleExpand={toggleBookExpand}
                        onDelete={() => confirmDeleteBook(book)}
                      >
                        <SortableChapterList
                          chapters={book.chapters}
                          currentChapterId={currentChapter?.id || null}
                          onChapterSelect={switchChapter}
                          onChapterDelete={chapterId => {
                            const chapter = book.chapters.find(c => c.id === chapterId);
                            if (chapter) {
                              confirmDeleteChapter(chapter);
                            }
                          }}
                          onChaptersReorder={reorderedIds =>
                            bookStore.reorderChapters(reorderedIds)
                          }
                        />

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
                          title={t('editor.actions.addChapter')}
                        >
                          <Plus size={12} />
                          <FileText size={12} />
                        </ChakraButton>
                      </BookItem>
                    </React.Fragment>
                  ))}
                </VStack>
              </>
            )}
          </VStack>
        </Sidebar>
      )}

      {/* Main content area with editor - simplified props */}
      <EditorContent
        h="100vh"
        onFullscreenChange={handleFullscreenChange}
        w={isFullscreen ? '100%' : undefined}
      />

      {/* Delete Book Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteBookDialogOpen}
        onClose={() => dialogService.closeDialog('deleteBook')}
        onConfirm={handleDeleteBook}
        title={t('editor.dialogs.deleteBook.title')}
        message={
          bookToDelete
            ? t('editor.dialogs.deleteBook.message', { title: bookToDelete.title })
            : ''
        }
        confirmButtonText={t('editor.dialogs.deleteBook.confirmButton')}
        additionalMessage={t('editor.dialogs.deleteBook.additionalMessage')}
        cancelRef={cancelRef}
        isDestructive={true}
      />

      {/* Delete Chapter Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteChapterDialogOpen}
        onClose={() => dialogService.closeDialog('deleteChapter')}
        onConfirm={handleDeleteChapter}
        title={t('editor.dialogs.deleteChapter.title')}
        message={
          chapterToDelete
            ? t('editor.dialogs.deleteChapter.message', { title: chapterToDelete.title })
            : ''
        }
        confirmButtonText={t('editor.dialogs.deleteChapter.confirmButton')}
        cancelRef={cancelRef}
        isDestructive={true}
      />
    </Flex>
  );
});

export default EditorPage;
