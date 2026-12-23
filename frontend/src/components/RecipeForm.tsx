/**
 * Form thêm / sửa món: thông tin chung, dinh dưỡng, nguyên liệu, các bước.
 * Ô số lưu dạng chuỗi trong lúc gõ, chỉ đổi sang số khi bấm lưu.
 * Giới hạn khớp backend/src/recipes/recipes.schemas.ts.
 */
import { Plus, X } from 'lucide-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { colors, fonts, icon, radius, space } from '@/theme';
import type { RecipeDetail, RecipeInput } from '@/types';
import { numberToText, parseNumber } from '@/utils/validate';
import { AppText } from './AppText';
import { Button } from './Button';
import { MacroBar } from './MacroBar';
import { TextField } from './TextField';

// ---- Dữ liệu nháp ----

interface IngredientDraft {
  key: string;
  name: string;
  quantity: string;
  unit: string;
}

interface StepDraft {
  key: string;
  description: string;
}

export interface RecipeDraft {
  title: string;
  description: string;
  imageUrl: string;
  prepTime: string;
  cookTime: string;
  servings: string;
  calories: string;
  proteinG: string;
  carbsG: string;
  fatG: string;
  ingredients: IngredientDraft[];
  instructions: StepDraft[];
}

type NumberField = 'prepTime' | 'cookTime' | 'servings' | 'calories' | 'proteinG' | 'carbsG' | 'fatG';
type TextFieldKey = 'title' | 'description' | 'imageUrl' | NumberField;

let keySeq = 0;
const newKey = () => `k${++keySeq}`;
const emptyIngredient = (): IngredientDraft => ({ key: newKey(), name: '', quantity: '', unit: '' });
const emptyStep = (): StepDraft => ({ key: newKey(), description: '' });

export function emptyDraft(): RecipeDraft {
  return {
    title: '',
    description: '',
    imageUrl: '',
    prepTime: '',
    cookTime: '',
    servings: '',
    calories: '',
    proteinG: '',
    carbsG: '',
    fatG: '',
    ingredients: [emptyIngredient()],
    instructions: [emptyStep()],
  };
}

export function draftFromRecipe(r: RecipeDetail): RecipeDraft {
  return {
    title: r.title,
    description: r.description ?? '',
    imageUrl: r.imageUrl ?? '',
    prepTime: numberToText(r.prepTime),
    cookTime: numberToText(r.cookTime),
    servings: numberToText(r.servings),
    calories: numberToText(r.calories),
    proteinG: numberToText(r.proteinG),
    carbsG: numberToText(r.carbsG),
    fatG: numberToText(r.fatG),
    ingredients: r.ingredients.length
      ? r.ingredients.map((i) => ({
          key: newKey(),
          name: i.name,
          quantity: numberToText(i.quantity),
          unit: i.unit ?? '',
        }))
      : [emptyIngredient()],
    instructions: r.instructions.length
      ? [...r.instructions]
          .sort((a, b) => a.stepNumber - b.stepNumber)
          .map((s) => ({ key: newKey(), description: s.description }))
      : [emptyStep()],
  };
}

// ---- Kiểm tra & chuyển sang body gửi API ----

type Errors = Record<string, string>;

interface NumberRule {
  integer: boolean;
  min: number;
  max: number;
  /** Ô trống thì dùng giá trị này; undefined = bắt buộc nhập. */
  empty?: number;
  requiredMessage?: string;
}

const NUMBER_RULES: Record<NumberField, NumberRule> = {
  prepTime: { integer: true, min: 0, max: 10_000, empty: 0 },
  cookTime: { integer: true, min: 0, max: 10_000, empty: 0 },
  servings: { integer: true, min: 1, max: 100, empty: 1 },
  calories: { integer: true, min: 0, max: 100_000, requiredMessage: 'Nhập lượng calo mỗi phần.' },
  proteinG: { integer: false, min: 0, max: 9_999.9, empty: 0 },
  carbsG: { integer: false, min: 0, max: 9_999.9, empty: 0 },
  fatG: { integer: false, min: 0, max: 9_999.9, empty: 0 },
};

function checkNumber(text: string, rule: NumberRule): { value?: number; error?: string } {
  const n = parseNumber(text);
  if (n === null) {
    return rule.empty === undefined ? { error: rule.requiredMessage ?? 'Không được để trống.' } : { value: rule.empty };
  }
  if (Number.isNaN(n)) return { error: 'Chỉ nhập số, ví dụ 12 hoặc 1,5.' };
  if (rule.integer && !Number.isInteger(n)) return { error: 'Nhập số nguyên.' };
  if (n < rule.min) return { error: `Ít nhất ${rule.min}.` };
  if (n > rule.max) return { error: `Tối đa ${numberToText(rule.max)}.` };
  return { value: rule.integer ? n : Math.round(n * 10) / 10 };
}

function validate(d: RecipeDraft): { input?: RecipeInput; errors: Errors } {
  const errors: Errors = {};

  const title = d.title.trim();
  if (!title) errors.title = 'Nhập tên món.';
  else if (title.length > 150) errors.title = 'Tên món tối đa 150 ký tự.';

  const description = d.description.trim();
  if (description.length > 5_000) errors.description = 'Mô tả tối đa 5000 ký tự.';

  const imageUrl = d.imageUrl.trim();
  if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) {
    errors.imageUrl = 'Link ảnh phải bắt đầu bằng http:// hoặc https://';
  } else if (imageUrl.length > 500) {
    errors.imageUrl = 'Link ảnh tối đa 500 ký tự.';
  }

  const numbers = {} as Record<NumberField, number>;
  for (const field of Object.keys(NUMBER_RULES) as NumberField[]) {
    const r = checkNumber(d[field], NUMBER_RULES[field]);
    if (r.error) errors[field] = r.error;
    else numbers[field] = r.value!;
  }

  // Dòng để trống hoàn toàn thì bỏ qua.
  const ingredients: RecipeInput['ingredients'] = [];
  for (const ing of d.ingredients) {
    const name = ing.name.trim();
    const unit = ing.unit.trim();
    if (!name && !ing.quantity.trim() && !unit) continue;
    if (!name) errors[`ing.${ing.key}.name`] = 'Nhập tên nguyên liệu.';
    else if (name.length > 150) errors[`ing.${ing.key}.name`] = 'Tối đa 150 ký tự.';
    if (unit.length > 30) errors[`ing.${ing.key}.unit`] = 'Đơn vị tối đa 30 ký tự.';
    const q = parseNumber(ing.quantity);
    if (q !== null && (Number.isNaN(q) || q < 0 || q > 999_999.99)) {
      errors[`ing.${ing.key}.quantity`] = 'Số lượng phải là số ≥ 0, ví dụ 200 hoặc 0,5.';
    }
    ingredients.push({ name, quantity: q === null || Number.isNaN(q) ? null : q, unit: unit || null });
  }
  if (!ingredients.length) errors.ingredients = 'Thêm ít nhất một nguyên liệu.';
  else if (ingredients.length > 50) errors.ingredients = 'Tối đa 50 nguyên liệu.';

  const instructions: RecipeInput['instructions'] = [];
  for (const step of d.instructions) {
    const description = step.description.trim();
    if (!description) continue;
    if (description.length > 2_000) errors[`step.${step.key}`] = 'Mỗi bước tối đa 2000 ký tự.';
    instructions.push({ description });
  }
  if (!instructions.length) errors.instructions = 'Thêm ít nhất một bước nấu.';
  else if (instructions.length > 50) errors.instructions = 'Tối đa 50 bước.';

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    input: {
      title,
      description: description || null,
      imageUrl: imageUrl || null,
      ...numbers,
      ingredients,
      instructions,
    },
  };
}

// ---- Component ----

interface Props {
  initial: RecipeDraft;
  submitLabel: string;
  submittingLabel: string;
  /** Ném lỗi nếu API lỗi — form sẽ hiện thông báo. */
  onSubmit: (input: RecipeInput) => Promise<void>;
  /** Phần đầu màn hình (tiêu đề, nút quay lại) — cuộn cùng form. */
  header?: ReactNode;
  paddingTop: number;
  paddingBottom: number;
  /** Báo true từ lần sửa đầu tiên (dùng để hỏi "Bỏ thay đổi?" khi rời màn hình). */
  onDirtyChange?: (dirty: boolean) => void;
}

export function RecipeForm({
  initial,
  submitLabel,
  submittingLabel,
  onSubmit,
  header,
  paddingTop,
  paddingBottom,
  onDirtyChange,
}: Props) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  // Mọi lần sửa đều tạo object draft mới, nên khác object ban đầu = đã sửa.
  const [initialDraft] = useState(draft);
  const dirty = draft !== initialDraft;
  const onDirtyChangeRef = useRef(onDirtyChange);
  onDirtyChangeRef.current = onDirtyChange;
  useEffect(() => {
    onDirtyChangeRef.current?.(dirty);
  }, [dirty]);

  const setField = (field: TextFieldKey) => (text: string) => {
    setDraft((d) => ({ ...d, [field]: text }));
    if (errors[field]) setErrors(({ [field]: _, ...rest }) => rest);
  };

  const clearError = (key: string) => {
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
  };

  const updateIngredient = (key: string, field: 'name' | 'quantity' | 'unit', text: string) => {
    setDraft((d) => ({ ...d, ingredients: d.ingredients.map((i) => (i.key === key ? { ...i, [field]: text } : i)) }));
    clearError(`ing.${key}.${field}`);
    clearError('ingredients');
  };

  const updateStep = (key: string, text: string) => {
    setDraft((d) => ({ ...d, instructions: d.instructions.map((s) => (s.key === key ? { ...s, description: text } : s)) }));
    clearError(`step.${key}`);
    clearError('instructions');
  };

  const submit = async () => {
    if (submittingRef.current) return;
    const { input, errors: errs } = validate(draft);
    setErrors(errs);
    if (!input) {
      setFormError('Còn vài chỗ chưa đúng — xem các ô tô đỏ ở trên.');
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmit(input);
    } catch (e) {
      setFormError(errorMessage(e));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // Xem trước tỉ lệ dinh dưỡng khi đã nhập ít nhất một chất.
  const macro = (text: string) => {
    const n = parseNumber(text);
    return n !== null && !Number.isNaN(n) && n > 0 ? n : 0;
  };
  const p = macro(draft.proteinG);
  const c = macro(draft.carbsG);
  const f = macro(draft.fatG);
  const kcalFromMacros = Math.round(p * 4 + c * 4 + f * 9);

  const numberProps = (field: NumberField, label: string, placeholder?: string) => ({
    label,
    value: draft[field],
    onChangeText: setField(field),
    error: errors[field],
    placeholder,
    keyboardType: NUMBER_RULES[field].integer ? ('number-pad' as const) : ('decimal-pad' as const),
    containerStyle: styles.col,
    maxLength: 8,
  });

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop, paddingBottom }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {header}

        {/* Thông tin chung */}
        <Section title="Thông tin chung">
          <TextField
            label="Tên món *"
            value={draft.title}
            onChangeText={setField('title')}
            placeholder="Ví dụ: Thịt rang cháy cạnh"
            maxLength={150}
            error={errors.title}
          />
          <TextField
            label="Mô tả"
            value={draft.description}
            onChangeText={setField('description')}
            placeholder="Vài dòng giới thiệu món"
            multiline
            maxLength={5_000}
            error={errors.description}
          />
          <TextField
            label="Link ảnh"
            value={draft.imageUrl}
            onChangeText={setField('imageUrl')}
            placeholder="https://…"
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={500}
            error={errors.imageUrl}
          />
          <View style={styles.row}>
            <TextField {...numberProps('prepTime', 'Chuẩn bị (phút)', '0')} />
            <TextField {...numberProps('cookTime', 'Nấu (phút)', '0')} />
            <TextField {...numberProps('servings', 'Khẩu phần', '1')} />
          </View>
        </Section>

        {/* Dinh dưỡng */}
        <Section title="Dinh dưỡng mỗi phần">
          <TextField {...numberProps('calories', 'Calo (kcal) *')} containerStyle={undefined} />
          <View style={styles.row}>
            <TextField {...numberProps('proteinG', 'Đạm (g)', '0')} />
            <TextField {...numberProps('carbsG', 'Tinh bột (g)', '0')} />
            <TextField {...numberProps('fatG', 'Chất béo (g)', '0')} />
          </View>
          {kcalFromMacros > 0 ? (
            <View style={styles.macroPreview}>
              <MacroBar proteinG={p} carbsG={c} fatG={f} height={10} gap={2} radius={4} />
              <AppText variant="caption" color={colors.onBgSoft}>
                Theo đạm, tinh bột, chất béo ≈ {kcalFromMacros} kcal
              </AppText>
            </View>
          ) : null}
        </Section>

        {/* Nguyên liệu */}
        <Section title="Nguyên liệu *" error={errors.ingredients}>
          <View style={styles.colHeads}>
            <AppText variant="caption" style={[styles.colHead, styles.ingName]}>
              Tên
            </AppText>
            <AppText variant="caption" style={[styles.colHead, styles.ingQty]}>
              Số lượng
            </AppText>
            <AppText variant="caption" style={[styles.colHead, styles.ingUnit]}>
              Đơn vị
            </AppText>
            <View style={styles.removeSpace} />
          </View>
          {draft.ingredients.map((ing, i) => {
            const rowErrors = [
              errors[`ing.${ing.key}.name`],
              errors[`ing.${ing.key}.quantity`],
              errors[`ing.${ing.key}.unit`],
            ].filter(Boolean);
            return (
              <View key={ing.key}>
                <View style={styles.ingRow}>
                  <TextField
                    value={ing.name}
                    onChangeText={(t) => updateIngredient(ing.key, 'name', t)}
                    placeholder="Thịt ba chỉ"
                    accessibilityLabel={`Tên nguyên liệu ${i + 1}`}
                    maxLength={150}
                    invalid={!!errors[`ing.${ing.key}.name`]}
                    containerStyle={styles.ingName}
                  />
                  <TextField
                    value={ing.quantity}
                    onChangeText={(t) => updateIngredient(ing.key, 'quantity', t)}
                    placeholder="300"
                    keyboardType="decimal-pad"
                    accessibilityLabel={`Số lượng nguyên liệu ${i + 1}`}
                    maxLength={10}
                    invalid={!!errors[`ing.${ing.key}.quantity`]}
                    containerStyle={styles.ingQty}
                  />
                  <TextField
                    value={ing.unit}
                    onChangeText={(t) => updateIngredient(ing.key, 'unit', t)}
                    placeholder="g"
                    autoCapitalize="none"
                    accessibilityLabel={`Đơn vị nguyên liệu ${i + 1}`}
                    maxLength={30}
                    invalid={!!errors[`ing.${ing.key}.unit`]}
                    containerStyle={styles.ingUnit}
                  />
                  <RemoveButton
                    label={`Xóa nguyên liệu ${i + 1}`}
                    hidden={draft.ingredients.length === 1}
                    onPress={() => setDraft((d) => ({ ...d, ingredients: d.ingredients.filter((x) => x.key !== ing.key) }))}
                  />
                </View>
                {rowErrors.length ? (
                  <AppText variant="caption" color={colors.dangerOnBg} style={styles.rowError}>
                    {rowErrors.join(' ')}
                  </AppText>
                ) : null}
              </View>
            );
          })}
          <AppText variant="caption" color={colors.onBgMuted}>
            Số lượng có thể để trống, ví dụ “muối — chút”.
          </AppText>
          <AddButton
            label="Thêm nguyên liệu"
            disabled={draft.ingredients.length >= 50}
            onPress={() => setDraft((d) => ({ ...d, ingredients: [...d.ingredients, emptyIngredient()] }))}
          />
        </Section>

        {/* Cách làm */}
        <Section title="Cách làm *" error={errors.instructions}>
          {draft.instructions.map((step, i) => (
            <View key={step.key} style={styles.stepRow}>
              <View style={styles.stepNum}>
                <AppText variant="caption" style={styles.stepNumText}>
                  {i + 1}
                </AppText>
              </View>
              <TextField
                value={step.description}
                onChangeText={(t) => updateStep(step.key, t)}
                placeholder={i === 0 ? 'Ví dụ: Ướp thịt với nước mắm, đường, tỏi trong 30 phút.' : 'Bước tiếp theo'}
                accessibilityLabel={`Bước ${i + 1}`}
                multiline
                maxLength={2_000}
                error={errors[`step.${step.key}`]}
                containerStyle={styles.stepField}
                style={styles.stepInput}
              />
              <RemoveButton
                label={`Xóa bước ${i + 1}`}
                hidden={draft.instructions.length === 1}
                onPress={() => setDraft((d) => ({ ...d, instructions: d.instructions.filter((x) => x.key !== step.key) }))}
              />
            </View>
          ))}
          <AddButton
            label="Thêm bước"
            disabled={draft.instructions.length >= 50}
            onPress={() => setDraft((d) => ({ ...d, instructions: [...d.instructions, emptyStep()] }))}
          />
        </Section>

        {formError ? (
          <View style={styles.errorBox} accessibilityLiveRegion="polite">
            <AppText color={colors.chili}>{formError}</AppText>
          </View>
        ) : null}
        <Button
          label={submitting ? submittingLabel : submitLabel}
          onPress={submit}
          disabled={submitting}
          style={styles.submit}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({ title, error, children }: { title: string; error?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="heading" color={colors.onBg}>
        {title}
      </AppText>
      {error ? (
        <AppText variant="caption" color={colors.dangerOnBg}>
          {error}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

function RemoveButton({ label, hidden, onPress }: { label: string; hidden: boolean; onPress: () => void }) {
  if (hidden) return <View style={styles.removeSpace} />;
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label} style={styles.remove}>
      <X size={icon.md} color={colors.onBgSoft} strokeWidth={icon.stroke} />
    </Pressable>
  );
}

function AddButton({ label, disabled, onPress }: { label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.add, (pressed || disabled) && styles.addPressed]}
    >
      <Plus size={icon.md} color={colors.onBg} strokeWidth={icon.stroke} />
      <AppText variant="bodyStrong" color={colors.onBg}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.xl - 4 },
  section: { marginTop: space.xl, gap: space.md },
  row: { flexDirection: 'row', gap: space.sm },
  col: { flex: 1 },
  macroPreview: { gap: space.xs },
  colHeads: { flexDirection: 'row', gap: space.sm, marginBottom: -space.sm },
  colHead: { fontFamily: fonts.semibold, color: colors.onBg },
  ingRow: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  ingName: { flex: 2.2 },
  ingQty: { flex: 1.1 },
  ingUnit: { flex: 1 },
  rowError: { marginTop: space.xs },
  removeSpace: { width: 24 },
  remove: { width: 24, height: 48, alignItems: 'center', justifyContent: 'center' },
  stepRow: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  stepNum: {
    width: 28,
    height: 28,
    marginTop: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.turmeric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { fontFamily: fonts.black, color: colors.ink },
  stepField: { flex: 1 },
  stepInput: { minHeight: 72 },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingVertical: space.md,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.onBgMuted,
  },
  addPressed: { opacity: 0.6 },
  errorBox: {
    marginTop: space.xl,
    padding: space.md,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.chili,
    backgroundColor: colors.surface,
  },
  submit: { marginTop: space.xl },
});
