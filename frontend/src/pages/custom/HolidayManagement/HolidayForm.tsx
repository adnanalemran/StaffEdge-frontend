import { useState, useEffect } from 'react';
import { CloseIcon } from '../../../icons';
import Button from '../../../components/ui/button/Button';
import Input from '../../../components/form/input/InputField';
import Label from '../../../components/form/Label';
import { Holiday, HolidayFormData } from './HolidayManagement';

interface HolidayFormProps {
  holiday?: Holiday | null;
  onSubmit: (data: HolidayFormData) => Promise<void>;
  onCancel: () => void;
}

export default function HolidayForm({ holiday, onSubmit, onCancel }: HolidayFormProps) {
  const [formData, setFormData] = useState<HolidayFormData>({
    name: '',
    date: '',
    type: 'public',
    description: '',
    isRecurring: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (holiday) {
      setFormData({
        name: holiday.name,
        date: holiday.date,
        type: holiday.type,
        description: holiday.description || '',
        isRecurring: holiday.isRecurring,
      });
    } else {
      setFormData({
        name: '',
        date: '',
        type: 'public',
        description: '',
        isRecurring: false,
      });
    }
  }, [holiday]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      setFormData(prev => ({
        ...prev,
        [name]: checkbox.checked,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {holiday ? 'Edit Holiday' : 'Add Holiday'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Holiday Name */}
          <div>
            <Label>
              Holiday Name <span className="text-red-500">*</span>
            </Label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter holiday name"
              required
            />
          </div>

          {/* Date */}
          <div>
            <Label>
              Date <span className="text-red-500">*</span>
            </Label>
            <Input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          {/* Type */}
          <div>
            <Label>
              Type <span className="text-red-500">*</span>
            </Label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              required
            >
              <option value="public">Public Holiday</option>
              <option value="company">Company Holiday</option>
              <option value="religious">Religious Holiday</option>
              <option value="national">National Holiday</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <Label>
              Description
            </Label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter description (optional)"
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 resize-none"
            />
          </div>

          {/* Is Recurring */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isRecurring"
              name="isRecurring"
              checked={formData.isRecurring}
              onChange={handleChange}
              className="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500"
            />
            <label htmlFor="isRecurring" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Recurring holiday (repeats annually)
            </label>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-500 hover:bg-gray-600"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? 'Saving...' : holiday ? 'Update Holiday' : 'Add Holiday'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
