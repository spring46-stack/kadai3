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
  Text,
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
  const totalHours = records.reduce(
    (total, record) => total + Number(record.time),
    0,
  );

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
    <Container maxW="none" px={{ base: 4, md: 6 }} py={2}>
      <Box maxW="792px">
        <Heading as="h1" fontSize="32px" mb={4}>
          学習記録アプリ
        </Heading>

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

        <Button
          border="1px solid"
          borderColor="gray.500"
          borderRadius="sm"
          color="black"
          fontSize="2xl"
          h="50px"
          mb={2}
          onClick={openNewRecordForm}
          w="full"
          _hover={{ bg: "gray.200" }}
        >
          新規登録
        </Button>

        {isLoading ? (
          <Flex
            align="center"
            aria-label="学習記録を読み込み中"
            justify="center"
            minH="72px"
            role="status"
          >
            <HStack spacing={3}>
              <Spinner color="gray.600" />
              <Text>読み込み中...</Text>
            </HStack>
          </Flex>
        ) : records.length === 0 ? (
          <Text color="gray.700" fontSize="2xl" py={2}>
            学習記録はまだありません。
          </Text>
        ) : (
          <VStack align="stretch" spacing={0}>
            {records.map((record) => (
              <Flex
                key={record.id}
                align="center"
                gap={2}
                justify="space-between"
                minH="50px"
              >
                <Flex flex="1" align="center" columnGap={2} wrap="wrap">
                  <Text fontSize="2xl">{record.title}</Text>
                  <Text fontSize="2xl">{record.time}時間</Text>
                </Flex>
                <HStack flexShrink={0} spacing={1}>
                  <Button
                    aria-label={`「${record.title}」を編集`}
                    border="1px solid"
                    borderColor="gray.500"
                    borderRadius="sm"
                    color="black"
                    fontSize="lg"
                    h="44px"
                    onClick={() => openEditRecordForm(record)}
                    px={3}
                    _hover={{ bg: "gray.200" }}
                  >
                    編集
                  </Button>
                  <Button
                    aria-label={`「${record.title}」を削除`}
                    border="1px solid"
                    borderColor="gray.500"
                    borderRadius="sm"
                    color="black"
                    fontSize="lg"
                    h="44px"
                    isLoading={deletingId === record.id}
                    onClick={() => void removeRecord(record)}
                    px={3}
                    _hover={{ bg: "gray.200" }}
                  >
                    削除
                  </Button>
                </HStack>
              </Flex>
            ))}
          </VStack>
        )}

        <Text fontSize="2xl" mt={2}>
          合計時間：{Number(totalHours.toFixed(1))} / 1000 (h)
        </Text>
      </Box>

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
              <Button
                border="1px solid"
                borderColor="gray.500"
                color="black"
                isLoading={isSaving}
                type="submit"
                _hover={{ bg: "gray.200" }}
              >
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
