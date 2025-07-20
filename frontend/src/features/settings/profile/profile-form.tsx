import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import React, { useRef, useState, useEffect } from 'react'
import useAuth from '@/hooks/useAuth'
import { toast } from 'sonner'
import http from '@/hooks/http'

const IMGBB_API_KEY = '9d6b1c613680574681a8cb6de2e44fc1'

const profileFormSchema = z.object({
  name: z
    .string()
    .min(2, {
      message: 'Name must be at least 2 characters.',
    })
    .max(30, {
      message: 'Name must not be longer than 30 characters.',
    }),
  email: z
    .string({
      required_error: 'Please select an email to display.',
    })
    .email(),
  bio: z.string().max(160).min(4),
  photoURL: z.string().url().optional(),
  gender: z.string().optional(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

// Default values for the form
const defaultValues: Partial<ProfileFormValues> = {
  bio: 'I own a computer.',
  photoURL: '',
  gender: '',
}

export default function ProfileForm() {
  const [uploading, setUploading] = useState(false)
  const [imgPreview, setImgPreview] = useState<string | undefined>(defaultValues.photoURL)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues,
    mode: 'onChange',
  })

  const { user, storeUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.photoURL) {
      setImgPreview(user.photoURL);
      form.setValue('photoURL', user.photoURL);
    }
    if (user?.name) form.setValue('name', user.name);
    if (user?.email) form.setValue('email', user.email);
    if (user?.bio) form.setValue('bio', user.bio);
    if (user?.gender) {
      let gender = user.gender;
      if (typeof gender === 'string') {
        gender = gender.trim();
        if (gender.toLowerCase() === 'male') gender = 'Male';
        else if (gender.toLowerCase() === 'female') gender = 'Female';
        else if (gender.toLowerCase() === 'other') gender = 'Other';
        else if (gender.toLowerCase().includes('prefer')) gender = 'Prefer not to say';
      }
      form.setValue('gender', gender);
    }
  }, [user, form]);

  // Handle image upload to imgbb
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('image', file)
    try {
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.success) {
        form.setValue('photoURL', data.data.url)
        setImgPreview(data.data.url)
        toast.success('Image uploaded successfully!')
      } else {
        toast.error('Image upload failed!')
      }
    } catch (_) {
      toast.error('Image upload error!')
    } finally {
      setUploading(false)
    }
  }

  const getRoleDisplayName = (role: number | undefined) => {
    switch (role) {
      case 1: return 'Admin'
      case 2: return 'User'
      case 3: return 'Guest'
      default: return 'User'
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(async (data) => {
          if (!user?.id) {
            toast.error('User ID missing. Cannot update profile.');
            return;
          }
          setSubmitting(true);
          try {
            const response = await http.put(`/api/user/update/${user.id}`, {
              Email: data.email,
              Name: data.name,
              PhotoURL: data.photoURL,
              Gender: data.gender,
              Bio: data.bio,
              
            });
            if (response.status === 200) {
              const updated = response.data;
              // Update user in localStorage and context
              const newUser = { ...user, ...updated, photoURL: data.photoURL, name: data.name, email: data.email, bio: data.bio, gender: data.gender };
              storeUser(newUser);
              toast.success('Profile updated successfully!');
            } else {
              toast.error('Failed to update profile. Please try again.');
            }
          } catch (_) {
            toast.error('Something went wrong. Please try again.');
          } finally {
            setSubmitting(false);
          }
        })}
        className='space-y-8'
      >
        {/* Profile Image Upload */}
        <div className='flex items-center gap-4'>
          <img
            src={imgPreview || '/avatars/01.png'}
            alt='Profile Preview'
            className='h-16 w-16 rounded-full object-cover border'
          />
          <input
            type='file'
            accept='image/*'
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleImageChange}
          />
          <Button
            type='button'
            variant='outline'
            size='sm'
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? 'Uploading...' : 'Change Photo'}
          </Button>
        </div>
        
        {/* Role Display (Read-only) */}
        <div className='space-y-2'>
          <FormLabel>Role</FormLabel>
          <div className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background'>
            {getRoleDisplayName(user?.role)}
          </div>
          <FormDescription>
            Your role cannot be changed from this form.
          </FormDescription>
        </div>

        <FormField
          control={form.control}
          name='name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder='Enter your name' {...field} />
              </FormControl>
              <FormDescription>
                This is your public display name. It can be your real name or a
                pseudonym.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder='Enter your email' {...field} />
              </FormControl>
              <FormDescription>
                You can manage verified email addresses in your{' '}
                <Link to='/'>email settings</Link>.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='gender'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gender</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder='Select your gender' />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value='Male'>Male</SelectItem>
                  <SelectItem value='Female'>Female</SelectItem>
                  <SelectItem value='Other'>Other</SelectItem>
                  <SelectItem value='Prefer not to say'>Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                This information helps us personalize your experience.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='bio'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Tell us a little bit about yourself'
                  className='resize-none'
                  {...field}
                />
              </FormControl>
              <FormDescription>
                You can <span>@mention</span> other users and organizations to
                link to them.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type='submit' disabled={submitting}>{submitting ? 'Saving...' : 'Update profile'}</Button>
      </form>
    </Form>
  )
}
