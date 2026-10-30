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
  const isSelected = category === selectedCategory;

  return (
    <button
      className={`flex flex-col cursor-pointer items-center justify-center gap-1 rounded-xl border-2 p-2 transition-all ${
        isSelected
          ? "border-accent bg-accent-muted"
          : "border-transparent bg-muted hover:bg-border"
      }`}
      onClick={() => onClick?.(category)}
    >
      <img
        src={getImage(category)}
        alt=""
        className="h-7 w-7 object-contain"
      />
      <span
        className={`w-full text-center text-[10px] font-semibold leading-tight ${
          isSelected ? "text-accent" : "text-muted-fg"
        }`}
      >
        {category}
      </span>
    </button>
  );
};

export default CategoryCard;
