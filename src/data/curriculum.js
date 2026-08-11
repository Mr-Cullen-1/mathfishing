// Source: Math_1-11_Поурочно_RUz_v4.xlsx (approved lesson plan, 15.07.2026).
// A topic belongs to the curriculum even when Math Fishing does not yet have a
// suitable question template for it. Such topics are deliberately not selected.
const topic = (id, block, title, playable = false) => ({ id, block, title, playable });

export const CURRICULUM = {
  1: {
    title: "1 класс",
    topics: [
      topic("numbers_1_10", 1, "Числа 1–10", true),
      topic("composition_2_10", 1, "Состав числа 2–10", true),
      topic("addition_subtraction_5", 2, "Сложение и вычитание в пределах 5", true),
      topic("addition_subtraction_10", 2, "Сложение и вычитание в пределах 10", true),
      topic("numbers_11_20", 3, "Числа 11–20, десяток", true),
      topic("crossing_ten_20", 4, "Переход через десяток в пределах 20", true),
      topic("numbers_21_100", 5, "Числа 21–100", true),
      topic("addition_subtraction_100", 6, "Сложение и вычитание в пределах 100", true),
      topic("word_problems", 6, "Текстовые задачи"),
      topic("geometry_length", 7, "Геометрия и длина"),
      topic("measurements", 7, "Величины: дм, м, масса, объём"),
    ],
  },
  2: { title: "2 класс", topics: [
    topic("numbering_100", 1, "Числа до 100; нумерация"), topic("operations_100", 2, "Сложение и вычитание в пределах 100"),
    topic("multiplication_table", 3, "Умножение табличное"), topic("division_table", 4, "Деление табличное"),
    topic("figures_perimeter", 5, "Фигуры; длина, периметр"), topic("expressions", 6, "Выражения"), topic("equations", 6, "Уравнения"),
    topic("fractions", 7, "Доли целого"), topic("time_money", 7, "Время, деньги; задачи"), topic("data", 7, "Работа с данными"),
  ] },
  3: { title: "3 класс", topics: [
    topic("numbering_1000", 1, "Числа до 1000; нумерация"), topic("operations_10000", 1, "Сложение и вычитание в пределах 10 000"),
    topic("multiplication_division", 2, "Табличное умножение и деление"), topic("divisors_multiples", 2, "Делители и кратные"),
    topic("division_remainder", 3, "Внетабличное умножение, деление и остаток"), topic("fractions", 4, "Доли и простые дроби"),
    topic("decimals", 4, "Десятичные дроби"), topic("geometry", 5, "Площадь, периметр и геометрия"), topic("measurements_equations", 6, "Величины, уравнения и задачи"), topic("data", 7, "Представление данных; диаграммы"),
  ] },
  4: { title: "4 класс", topics: [
    topic("large_numbers", 1, "Многозначные числа"), topic("written_operations", 2, "Письменные умножение и деление"),
    topic("measurements", 3, "Величины; среднее арифметическое"), topic("fractions", 4, "Дроби: сравнение, действия"), topic("decimals", 4, "Десятичные дроби"),
    topic("geometry", 5, "Геометрия: углы, фигуры, координаты и симметрия"), topic("equations", 6, "Уравнения и задачи"), topic("logic_data", 7, "Логика, неравенства, данные и графики"),
  ] },
  5: { title: "5 класс", topics: [
    topic("integers", 1, "Натуральные и отрицательные числа"), topic("fractions", 2, "Обыкновенные дроби и смешанные числа"),
    topic("decimals_percent", 3, "Десятичные дроби и проценты"), topic("geometry_volume", 4, "Геометрия и объём"),
  ] },
  6: { title: "6 класс", topics: [
    topic("divisibility", 1, "Делимость"), topic("fractions", 2, "Дроби: действия"), topic("decimals", 3, "Десятичные дроби: действия"),
    topic("ratios_percent", 4, "Отношения, пропорции, проценты"), topic("rational_numbers", 5, "Рациональные числа"), topic("algebra", 6, "Координаты, выражения и уравнения"),
    topic("geometry", 7, "Геометрия: окружность, треугольник, площади и объём"), topic("data", 8, "Работа с данными"),
  ] },
  7: { title: "7 класс", topics: [
    topic("expressions", 1, "Алгебраические выражения"), topic("linear_equations", 2, "Линейные уравнения"), topic("polynomials", 3, "Степени, одночлены и многочлены"),
    topic("identities", 4, "Формулы сокращённого умножения"), topic("algebraic_fractions", 5, "Алгебраические дроби"), topic("functions", 6, "Функции и графики"),
    topic("systems", 7, "Системы линейных уравнений"), topic("data", 8, "Данные и комбинаторика"), topic("geometry", 9, "Геометрия: треугольники, параллельные прямые, построения"),
  ] },
  8: { title: "8 класс", topics: [
    topic("rational_fractions", 1, "Рациональные дроби"), topic("inverse_function", 1, "Функция y=k/x"), topic("roots", 2, "Корни и степени"),
    topic("quadratics", 3, "Квадратные уравнения"), topic("inequalities", 4, "Неравенства"), topic("modulus", 4, "Модуль"), topic("statistics", 5, "Статистика, комбинаторика и анализ данных"),
    topic("geometry", 6, "Геометрия: четырёхугольники, Пифагор, подобие, окружность и векторы"),
  ] },
  9: { title: "9 класс", topics: [
    topic("quadratic_function", 1, "Квадратичная функция"), topic("equations_systems", 2, "Уравнения и системы"), topic("inequalities", 3, "Неравенства"),
    topic("progressions", 4, "Прогрессии"), topic("probability", 5, "Статистика и вероятность"), topic("trigonometry", 6, "Тригонометрия"), topic("geometry", 7, "Геометрия: подобие, преобразования, окружность и векторы"), topic("dtm", 8, "Геометрия и тригонометрия ДТМ"),
  ] },
  10: { title: "10 класс", topics: [
    topic("trig_functions", 1, "Тригонометрические функции"), topic("functions", 1, "Функции"), topic("trig_equations", 2, "Тригонометрические уравнения и неравенства"),
    topic("derivative", 3, "Производная и её применение"), topic("logarithms", 4, "Показательные и логарифмические функции"), topic("irrational_equations", 5, "Рациональные и иррациональные уравнения"),
    topic("probability", 6, "Теория вероятностей"), topic("geometry", 7, "Геометрия: прямые, плоскости, многогранники и векторы"),
  ] },
  11: { title: "11 класс", topics: [
    topic("integral", 1, "Первообразная и интеграл"), topic("logarithms", 2, "Показательные и логарифмические уравнения и неравенства"),
    topic("probability", 3, "Комбинаторика и вероятность"), topic("data", 4, "Анализ данных и статистика"), topic("geometry", 5, "Геометрия: многогранники, тела вращения, координаты и векторы"), topic("dtm_review", 6, "Повторение алгебры и геометрии ДТМ"),
  ] },
};

export const getTopic = (grade, topicId) => CURRICULUM[grade]?.topics.find((item) => item.id === topicId) ?? null;

export const getPlayableTopics = (grade, topicIds) => {
  const topics = CURRICULUM[grade]?.topics ?? [];
  return topics.filter((item) => item.playable && (!topicIds || topicIds.includes(item.id)));
};
