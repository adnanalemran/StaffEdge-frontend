using System;
using System.Linq;

namespace LeetCode
{
    public class Solution
    {
        public void ReverseString(char[] s)
        {
            int left = 0;
            int right = s.Length - 1;
            while (left < right)
            {
                char temp = s[left];
                s[left] = s[right];
                s[right] = temp;

                left++;
                right--;
            }
        }

        public bool IsPalindrome(int x)
        {
            if (x < 0) return false; // Negative numbers are not palindromes

            int original = x;
            int reversed = 0;

            while (x > 0)
            {
                int digit = x % 10;
                reversed = reversed * 10 + digit;
                x /= 10;
            }

            return original == reversed;
        }
    }

    class Program
    {
        static void Main(string[] args)
        {
            Solution solution = new Solution();

            bool value = solution.IsPalindrome(-100);
            Console.WriteLine(value); // Output: False

            bool value2 = solution.IsPalindrome(121);
            Console.WriteLine(value2); // Output: True
        }
    }
}
