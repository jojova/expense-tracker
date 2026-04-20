interface CategoryCardProps {
  category: string;
  selectedCategory: string;
  onClick?: (category: string) => void;
}

const imageModules = import.meta.glob("../assets/*.png", {
  eager: true,
  import: "default",
});

const getImage = (category: string): string => {
  const key = `../assets/${category.toLowerCase().replace(/\s+/g, "-")}.png`;
  return (imageModules[key] as string) ?? "";
};

const CategoryCard = ({
  category,
  selectedCategory,
  onClick,
}: CategoryCardProps) => {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl p-1.5 py-2 transition-all ${
        category === selectedCategory
          ? "border-accentColor bg-secondaryColor border-2"
          : "border-accentColor/20 bg-accentColor/40 border"
      }`}
      onClick={() => onClick?.(category)}
    >
      <img
        src={getImage(category)}
        alt=""
        className="pointer-events-none h-7 w-7"
      />
      <label className="font-Jost mt-0.5 w-full text-center text-[10px] leading-tight font-semibold wrap-break-word text-white">
        {category}
      </label>
    </div>
  );
};

export default CategoryCard;
