import { FiPlus, FiMinus } from 'react-icons/fi';

const QuantitySelector = ({
  value,
  onChange,
  min = 0.5,
  max = 10,
  step = 0.5,
  unit = 'kg',
  size = 'md',
  disabled = false
}) => {
  const handleDecrement = () => {
    const newValue = Math.max(min, value - step);
    onChange(Number(newValue.toFixed(2)));
  };

  const handleIncrement = () => {
    const newValue = Math.min(max, value + step);
    onChange(Number(newValue.toFixed(2)));
  };

  const sizeClasses = {
    sm: {
      container: 'text-sm',
      button: 'w-6 h-6',
      display: 'w-10',
      icon: 'w-3 h-3'
    },
    md: {
      container: 'text-sm',
      button: 'w-8 h-8',
      display: 'w-14',
      icon: 'w-3 h-3'
    },
    lg: {
      container: 'text-base',
      button: 'w-10 h-10',
      display: 'w-20',
      icon: 'w-4 h-4'
    }
  };

  const classes = sizeClasses[size] || sizeClasses.md;

  return (
    <div className={`flex items-center bg-ocean-50 rounded-lg ${classes.container}`}>
      <button
        onClick={handleDecrement}
        disabled={disabled || value <= min}
        className={`${classes.button} flex items-center justify-center rounded-full
                  bg-ocean-100 hover:bg-ocean-200 text-ocean-700
                  transition-colors duration-200 font-bold
                  disabled:opacity-50 disabled:cursor-not-allowed`}
        aria-label="Decrease quantity"
      >
        <FiMinus className={classes.icon} />
      </button>

      <span className={`${classes.display} text-center font-medium text-ocean-700`}>
        {value}
        {unit === 'piece' ? '' : unit}
      </span>

      <button
        onClick={handleIncrement}
        disabled={disabled || value >= max}
        className={`${classes.button} flex items-center justify-center rounded-full
                  bg-ocean-100 hover:bg-ocean-200 text-ocean-700
                  transition-colors duration-200 font-bold
                  disabled:opacity-50 disabled:cursor-not-allowed`}
        aria-label="Increase quantity"
      >
        <FiPlus className={classes.icon} />
      </button>
    </div>
  );
};

export default QuantitySelector;
