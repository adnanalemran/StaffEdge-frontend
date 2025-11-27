import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useQueryClient, useMutation } from '@tanstack/react-query';
import http from '@/utils/BaseURL';
import { useState } from 'react';
import { toast } from 'sonner';

const Add = () => {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      return await http.post('/genders', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genders"] });
      toast.success("Gender added successfully");
      setOpen(false);
    },
    onError: (error) => {
      toast.error(error.message)
    }
  });

 

const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const name = formData.get('gender') as string;

    mutation.mutate({ name }); // no status field
};

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="space-x-1">
          <span>Add Gender</span> <UserPlus size={18} />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Gender</DialogTitle>
            <DialogDescription>
              Fill the form below
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2 py-4">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="gender">
                Gender
              </Label>
              <Input
                id="gender"
                name="gender"
                required
              />
            </div>
          </div>

          <DialogFooter className="sm:justify-start">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>

            <DialogClose asChild>
              <Button type="button" variant="secondary">
                Close
              </Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default Add;
