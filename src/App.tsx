import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Container,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Heading,
  HStack,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Spinner,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { Record } from "./domain/record";
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from "./data/recordRepository";

type RecordFormValues = {
  title: string;
  time: number | undefined;
};

const emptyForm: RecordFormValues = { title: "", time: undefined };

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "予期しないエラーが発生しました。";
}

function App() {
  const [records, setRecords] = useState<Record[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<Record | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<RecordFormValues>({ defaultValues: emptyForm });

  const loadRecords = async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      setRecords(await listRecords());
    } catch (error) {
      setLoadError(`学習記録を取得できませんでした: ${getErrorMessage(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    listRecords()
      .then((loadedRecords) => {
        if (isActive) {
          setRecords(loadedRecords);
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setLoadError(
            `学習記録を取得できませんでした: ${getErrorMessage(error)}`,
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const closeForm = () => {
    setEditingRecord(null);
    reset(emptyForm);
    setSaveError(null);
    onClose();
  };

  const openNewRecordForm = () => {
    setEditingRecord(null);
    reset(emptyForm);
    setSaveError(null);
    onOpen();
  };

  const openEditRecordForm = (record: Record) => {
    setEditingRecord(record);
    reset({ title: record.title, time: Number(record.time) });
    setSaveError(null);
    onOpen();
  };

  const saveRecord: SubmitHandler<RecordFormValues> = async ({
    title,
    time,
  }) => {
    if (time === undefined || !Number.isFinite(time)) {
      setError("time", {
        type: "validate",
        message: "時間の入力は必須です",
      });
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      const input = {
        title: title.trim(),
        time,
      };

      if (editingRecord) {
        const updatedRecord = await updateRecord(editingRecord.id, input);
        setRecords((currentRecords) =>
          currentRecords.map((currentRecord) =>
            currentRecord.id === updatedRecord.id
              ? updatedRecord
              : currentRecord,
          ),
        );
      } else {
        const createdRecord = await createRecord(input);
        setRecords((currentRecords) => [...currentRecords, createdRecord]);
      }

      closeForm();
    } catch (error) {
      const action = editingRecord ? "更新" : "登録";
      setSaveError(`${action}できませんでした: ${getErrorMessage(error)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const removeRecord = async (record: Record) => {
    setDeletingId(record.id);
    setLoadError(null);

    try {
      await deleteRecord(record.id);
      setRecords((currentRecords) =>
        currentRecords.filter(
          (currentRecord) => currentRecord.id !== record.id,
        ),
      );
    } catch (error) {
      setLoadError(`削除できませんでした: ${getErrorMessage(error)}`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Container maxW="container.lg" py={{ base: 8, md: 12 }}>
      <VStack align="stretch" spacing={8}>
        <Flex
          align={{ base: "stretch", sm: "center" }}
          direction={{ base: "column", sm: "row" }}
          justify="space-between"
          gap={4}
        >
          <Box>
            <Text color="teal.600" fontSize="sm" fontWeight="bold">
              STUDY TRACKER
            </Text>
            <Heading as="h1" mt={1} size="xl">
              学習記録
            </Heading>
          </Box>
          <Button colorScheme="teal" onClick={openNewRecordForm}>
            新規登録
          </Button>
        </Flex>

        {loadError && (
          <VStack align="stretch" spacing={2}>
            <Alert status="error">
              <AlertIcon />
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <Button
              alignSelf="flex-start"
              onClick={() => {
                setLoadError(null);
                setIsLoading(true);
                void loadRecords();
              }}
              size="sm"
              variant="outline"
            >
              再読み込み
            </Button>
          </VStack>
        )}

        {isLoading ? (
          <Flex
            align="center"
            aria-label="学習記録を読み込み中"
            justify="center"
            minH="240px"
            role="status"
          >
            <HStack spacing={3}>
              <Spinner color="teal.500" />
              <Text>読み込み中...</Text>
            </HStack>
          </Flex>
        ) : records.length === 0 ? (
          <Text color="gray.600" py={12} textAlign="center">
            学習記録はまだありません。
          </Text>
        ) : (
          <TableContainer border="1px" borderColor="gray.200" borderRadius="lg">
            <Table variant="simple">
              <Thead bg="gray.50">
                <Tr>
                  <Th>学習内容</Th>
                  <Th isNumeric>学習時間</Th>
                  <Th>操作</Th>
                </Tr>
              </Thead>
              <Tbody>
                {records.map((record) => (
                  <Tr key={record.id}>
                    <Td>{record.title}</Td>
                    <Td isNumeric>{record.time} 時間</Td>
                    <Td>
                      <HStack spacing={2}>
                        <Button
                          aria-label={`「${record.title}」を編集`}
                          onClick={() => openEditRecordForm(record)}
                          size="sm"
                          variant="outline"
                        >
                          編集
                        </Button>
                        <Button
                          aria-label={`「${record.title}」を削除`}
                          colorScheme="red"
                          isLoading={deletingId === record.id}
                          onClick={() => void removeRecord(record)}
                          size="sm"
                          variant="outline"
                        >
                          削除
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </TableContainer>
        )}
      </VStack>

      <Modal isCentered isOpen={isOpen} onClose={closeForm}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            <Heading as="h2" size="md">
              {editingRecord ? "記録編集" : "新規登録"}
            </Heading>
          </ModalHeader>
          <ModalCloseButton />
          <form noValidate onSubmit={handleSubmit(saveRecord)}>
            <ModalBody>
              <VStack align="stretch" spacing={4}>
                {saveError && (
                  <Alert status="error">
                    <AlertIcon />
                    <AlertDescription>{saveError}</AlertDescription>
                  </Alert>
                )}
                <FormControl isInvalid={Boolean(errors.title)} isRequired>
                  <FormLabel htmlFor="record-title">学習内容</FormLabel>
                  <Input
                    id="record-title"
                    {...register("title", {
                      required: "内容の入力は必須です",
                      validate: (value) =>
                        value.trim().length > 0 || "内容の入力は必須です",
                    })}
                  />
                  <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
                </FormControl>
                <FormControl isInvalid={Boolean(errors.time)} isRequired>
                  <FormLabel htmlFor="record-time">学習時間（時間）</FormLabel>
                  <Input
                    id="record-time"
                    min="0"
                    step="0.1"
                    type="number"
                    {...register("time", {
                      setValueAs: (value: string) =>
                        value === "" ? undefined : Number(value),
                      required: "時間の入力は必須です",
                      min: {
                        value: 0,
                        message: "時間は0以上である必要があります",
                      },
                    })}
                  />
                  <FormErrorMessage>{errors.time?.message}</FormErrorMessage>
                </FormControl>
              </VStack>
            </ModalBody>
            <ModalFooter gap={3}>
              <Button onClick={closeForm} variant="ghost">
                キャンセル
              </Button>
              <Button colorScheme="teal" isLoading={isSaving} type="submit">
                {editingRecord ? "保存" : "登録"}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </Container>
  );
}

export default App;
